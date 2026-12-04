import { Router, type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import { db, getSetting, logSecurityEvent, setSetting } from '../db.ts';
import { DEFAULT_SITE_CONFIG } from '../seed.ts';
import {
  checkRateLimit,
  clearAuthCookie,
  generateToken,
  generateTotpSecret,
  getClientIp,
  hashPassword,
  hashToken,
  sanitizeUrl,
  setAuthCookie,
  validateEmail,
  verifyPassword,
  verifyTotp,
} from '../security.ts';

export const ownerRouter = Router();

const OWNER_COOKIE = 'ad_owner_session';
const OWNER_SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const IDLE_LOCK_MS = 15 * 60 * 1000;

const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const ALLOWED_MIMES: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/avif': '.avif',
};

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
    filename: (_req, file, cb) => {
      const ext = ALLOWED_MIMES[file.mimetype] || '.jpg';
      cb(null, `asset_${Date.now()}_${generateToken(6)}${ext}`);
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIMES[file.mimetype]) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, WebP, and AVIF images up to 5MB are allowed.'));
    }
  },
});

interface OwnerRecord {
  id: number;
  username: string;
  email: string;
  password_hash: string;
  totp_secret: string;
  totp_enabled: number;
  created_at: string;
  updated_at: string;
}

interface OwnerSessionRecord {
  token_hash: string;
  owner_id: number;
  ip_address: string;
  user_agent: string;
  is_locked: number;
  reauth_verified_at: string;
  last_activity_at: string;
  created_at: string;
  expires_at: string;
}

interface AuthenticatedOwnerReq extends Request {
  owner?: OwnerRecord;
  ownerSession?: OwnerSessionRecord;
}

function getEnvOwnerCredentials(): { email: string; password: string } | null {
  const email = process.env.OWNER_EMAIL?.trim().toLowerCase() || '';
  const password = process.env.OWNER_PASSWORD?.trim() || '';
  if (email && password) {
    return { email, password };
  }
  return null;
}

function getOwnerAccount(): OwnerRecord | null {
  const row = db.prepare('SELECT * FROM owner_account WHERE id = 1').get() as OwnerRecord | undefined;
  return row || null;
}

function verifyOwnerCredentials(identifier: string, password: string): OwnerRecord | null {
  const cleanId = identifier.trim().toLowerCase();
  const envCreds = getEnvOwnerCredentials();
  const dbOwner = getOwnerAccount();

  // Configured environment override always takes precedence
  if (envCreds) {
    const emailMatches = cleanId === envCreds.email || (dbOwner && cleanId === dbOwner.username.toLowerCase());
    if (emailMatches && password === envCreds.password) {
      if (!dbOwner) {
        const now = new Date().toISOString();
        const username = envCreds.email.split('@')[0] || 'owner';
        db.prepare(
          "INSERT INTO owner_account (id, username, email, password_hash, totp_secret, totp_enabled, created_at, updated_at) VALUES (1, ?, ?, ?, '', 0, ?, ?)"
        ).run(username, envCreds.email, hashPassword(envCreds.password), now, now);
        return getOwnerAccount();
      }
      return dbOwner;
    }
    return null;
  }

  if (!dbOwner) return null;
  const matchesId = cleanId === dbOwner.email.toLowerCase() || cleanId === dbOwner.username.toLowerCase();
  if (!matchesId) return null;
  if (!verifyPassword(password, dbOwner.password_hash)) return null;
  return dbOwner;
}

function extractOwnerToken(req: Request): string {
  const cookieToken = req.cookies?.[OWNER_COOKIE];
  if (typeof cookieToken === 'string' && cookieToken.length > 0) return cookieToken;
  const auth = req.headers.authorization;
  if (typeof auth === 'string' && auth.startsWith('Bearer ')) {
    return auth.slice(7).trim();
  }
  return '';
}

function resolveOwnerSession(req: Request): { owner: OwnerRecord; session: OwnerSessionRecord } | null {
  const token = extractOwnerToken(req);
  if (!token) return null;
  const tokenHash = hashToken(token);
  const now = new Date().toISOString();
  const session = db.prepare('SELECT * FROM owner_sessions WHERE token_hash = ?').get(tokenHash) as
    | OwnerSessionRecord
    | undefined;
  if (!session || session.expires_at < now) {
    if (session) db.prepare('DELETE FROM owner_sessions WHERE token_hash = ?').run(tokenHash);
    return null;
  }
  const owner = getOwnerAccount();
  if (!owner || owner.id !== session.owner_id) return null;

  // Enforce inactivity lock
  const lastActivity = new Date(session.last_activity_at).getTime();
  if (!session.is_locked && Date.now() - lastActivity > IDLE_LOCK_MS) {
    db.prepare('UPDATE owner_sessions SET is_locked = 1 WHERE token_hash = ?').run(tokenHash);
    session.is_locked = 1;
  }

  return { owner, session };
}

function requireUnlockedOwner(req: AuthenticatedOwnerReq, res: Response, next: NextFunction): void {
  const resolved = resolveOwnerSession(req);
  if (!resolved) {
    res.status(401).json({ error: 'Owner authentication required.' });
    return;
  }
  if (resolved.session.is_locked) {
    res.status(423).json({
      error: 'Session is locked. Password re-authentication is required.',
      locked: true,
      ownerEmail: resolved.owner.email,
      ownerUsername: resolved.owner.username,
    });
    return;
  }
  const now = new Date().toISOString();
  db.prepare('UPDATE owner_sessions SET last_activity_at = ? WHERE token_hash = ?').run(now, resolved.session.token_hash);
  req.owner = resolved.owner;
  req.ownerSession = resolved.session;
  next();
}

// --- Auth & Session Status ---

ownerRouter.get('/api/owner/status', (req, res) => {
  const envCreds = getEnvOwnerCredentials();
  const owner = getOwnerAccount();
  const setupRequired = !envCreds && !owner;
  const resolved = resolveOwnerSession(req);

  res.json({
    setupRequired,
    envOverrideActive: Boolean(envCreds),
    authenticated: Boolean(resolved),
    locked: Boolean(resolved?.session.is_locked),
    owner: resolved
      ? {
          username: resolved.owner.username,
          email: resolved.owner.email,
          totpEnabled: Boolean(resolved.owner.totp_enabled),
        }
      : null,
  });
});

// One-time Owner Setup / Claim (locks permanently once claimed or if env credentials exist)
ownerRouter.post('/api/owner/setup', (req, res) => {
  const ip = getClientIp(req);
  const envCreds = getEnvOwnerCredentials();
  if (envCreds || getOwnerAccount()) {
    res.status(403).json({ error: 'Owner account is already initialized.' });
    return;
  }

  const username = String(req.body?.username || '').trim();
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  if (username.length < 3 || username.length > 40 || !/^[a-zA-Z0-9._-]+$/.test(username)) {
    res.status(400).json({ error: 'Username must be 3-40 alphanumeric characters.' });
    return;
  }
  if (!validateEmail(email)) {
    res.status(400).json({ error: 'Please enter a valid owner email address.' });
    return;
  }
  if (password.length < 10) {
    res.status(400).json({ error: 'Owner password must be at least 10 characters long.' });
    return;
  }

  const now = new Date().toISOString();
  try {
    db.prepare(
      "INSERT INTO owner_account (id, username, email, password_hash, totp_secret, totp_enabled, created_at, updated_at) VALUES (1, ?, ?, ?, '', 0, ?, ?)"
    ).run(username, email, hashPassword(password), now, now);
  } catch {
    res.status(409).json({ error: 'Owner account is already configured.' });
    return;
  }

  const token = generateToken(32);
  const expiresAt = new Date(Date.now() + OWNER_SESSION_TTL_MS).toISOString();
  db.prepare(
    'INSERT INTO owner_sessions (token_hash, owner_id, ip_address, user_agent, is_locked, reauth_verified_at, last_activity_at, created_at, expires_at) VALUES (?, 1, ?, ?, 0, ?, ?, ?, ?)'
  ).run(hashToken(token), ip, String(req.headers['user-agent'] || '').slice(0, 250), now, now, now, expiresAt);

  setAuthCookie(res, OWNER_COOKIE, token, OWNER_SESSION_TTL_MS);
  logSecurityEvent('OWNER_ACCOUNT_CLAIMED', email, ip, String(req.headers['user-agent'] || ''), 'Initial owner setup completed');

  res.status(201).json({
    ok: true,
    token,
    owner: { username, email, totpEnabled: false },
  });
});

ownerRouter.post('/api/owner/login', (req, res) => {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`owner-login:${ip}`, 6, 15 * 60 * 1000);
  if (!limit.allowed) {
    logSecurityEvent('OWNER_RATE_LIMITED', String(req.body?.identifier || ''), ip, String(req.headers['user-agent'] || ''), 'Login rate limit exceeded');
    res.status(429).json({ error: `Too many login attempts. Please wait ${limit.retryAfterSec} seconds.` });
    return;
  }

  const identifier = String(req.body?.identifier || '').trim();
  const password = String(req.body?.password || '');
  const totpCode = String(req.body?.totpCode || '').trim();

  const owner = verifyOwnerCredentials(identifier, password);
  if (!owner) {
    logSecurityEvent('OWNER_LOGIN_FAILED', identifier || 'unknown', ip, String(req.headers['user-agent'] || ''), 'Invalid credentials');
    res.status(401).json({ error: 'Invalid credentials.' });
    return;
  }

  if (owner.totp_enabled && owner.totp_secret) {
    if (!totpCode) {
      res.status(202).json({ requiresTotp: true });
      return;
    }
    if (!verifyTotp(owner.totp_secret, totpCode)) {
      logSecurityEvent('OWNER_2FA_FAILED', owner.email, ip, String(req.headers['user-agent'] || ''), 'Invalid TOTP code');
      res.status(401).json({ error: 'Invalid two-factor authentication code.' });
      return;
    }
  }

  const now = new Date().toISOString();
  const token = generateToken(32);
  const expiresAt = new Date(Date.now() + OWNER_SESSION_TTL_MS).toISOString();

  db.prepare(
    'INSERT INTO owner_sessions (token_hash, owner_id, ip_address, user_agent, is_locked, reauth_verified_at, last_activity_at, created_at, expires_at) VALUES (?, ?, ?, ?, 0, ?, ?, ?, ?)'
  ).run(hashToken(token), owner.id, ip, String(req.headers['user-agent'] || '').slice(0, 250), now, now, now, expiresAt);

  setAuthCookie(res, OWNER_COOKIE, token, OWNER_SESSION_TTL_MS);
  logSecurityEvent('OWNER_LOGIN_SUCCESS', owner.email, ip, String(req.headers['user-agent'] || ''), 'Session established');

  res.json({
    ok: true,
    token,
    owner: { username: owner.username, email: owner.email, totpEnabled: Boolean(owner.totp_enabled) },
  });
});

ownerRouter.post('/api/owner/lock', (req, res) => {
  const resolved = resolveOwnerSession(req);
  if (resolved) {
    db.prepare('UPDATE owner_sessions SET is_locked = 1 WHERE token_hash = ?').run(resolved.session.token_hash);
    logSecurityEvent('OWNER_SESSION_LOCKED', resolved.owner.email, getClientIp(req), String(req.headers['user-agent'] || ''), 'Session locked');
  }
  res.json({ ok: true, locked: true });
});

ownerRouter.post('/api/owner/reauth', (req, res) => {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`owner-reauth:${ip}`, 8, 15 * 60 * 1000);
  if (!limit.allowed) {
    res.status(429).json({ error: `Too many attempts. Please wait ${limit.retryAfterSec} seconds.` });
    return;
  }

  const resolved = resolveOwnerSession(req);
  if (!resolved) {
    res.status(401).json({ error: 'No active owner session. Please sign in again.' });
    return;
  }

  const password = String(req.body?.password || '');
  const totpCode = String(req.body?.totpCode || '').trim();
  const verifiedOwner = verifyOwnerCredentials(resolved.owner.email, password);
  if (!verifiedOwner) {
    logSecurityEvent('OWNER_REAUTH_FAILED', resolved.owner.email, ip, String(req.headers['user-agent'] || ''), 'Wrong password');
    res.status(401).json({ error: 'Incorrect password.' });
    return;
  }

  if (verifiedOwner.totp_enabled && verifiedOwner.totp_secret) {
    if (!totpCode) {
      res.status(202).json({ requiresTotp: true });
      return;
    }
    if (!verifyTotp(verifiedOwner.totp_secret, totpCode)) {
      res.status(401).json({ error: 'Invalid 2FA code.' });
      return;
    }
  }

  const now = new Date().toISOString();
  db.prepare('UPDATE owner_sessions SET is_locked = 0, reauth_verified_at = ?, last_activity_at = ? WHERE token_hash = ?').run(
    now,
    now,
    resolved.session.token_hash
  );
  logSecurityEvent('OWNER_REAUTH_SUCCESS', resolved.owner.email, ip, String(req.headers['user-agent'] || ''), 'Dashboard unlocked');

  res.json({ ok: true, locked: false });
});

ownerRouter.post('/api/owner/logout', (req, res) => {
  const resolved = resolveOwnerSession(req);
  if (resolved) {
    db.prepare('DELETE FROM owner_sessions WHERE token_hash = ?').run(resolved.session.token_hash);
    logSecurityEvent('OWNER_LOGOUT', resolved.owner.email, getClientIp(req), String(req.headers['user-agent'] || ''), 'Signed out');
  }
  clearAuthCookie(res, OWNER_COOKIE);
  res.json({ ok: true });
});

// --- Protected Overview & Site Config ---

ownerRouter.get('/api/owner/overview', requireUnlockedOwner, (_req, res) => {
  const totalProjects = (db.prepare('SELECT COUNT(*) as c FROM projects').get() as { c: number }).c;
  const publishedProjects = (db.prepare('SELECT COUNT(*) as c FROM projects WHERE published = 1').get() as { c: number }).c;
  const totalInquiries = (db.prepare('SELECT COUNT(*) as c FROM inquiries').get() as { c: number }).c;
  const newInquiries = (db.prepare("SELECT COUNT(*) as c FROM inquiries WHERE status = 'New'").get() as { c: number }).c;
  const totalVisitors = (db.prepare('SELECT COUNT(*) as c FROM visitors').get() as { c: number }).c;
  const verifiedVisitors = (db.prepare('SELECT COUNT(*) as c FROM visitors WHERE email_verified = 1').get() as { c: number }).c;
  const totalServices = (db.prepare('SELECT COUNT(*) as c FROM services').get() as { c: number }).c;
  const totalCreative = (db.prepare('SELECT COUNT(*) as c FROM creative_works').get() as { c: number }).c;
  const totalBlogPosts = (db.prepare('SELECT COUNT(*) as c FROM blog_posts').get() as { c: number }).c;
  const totalViews = (db.prepare('SELECT COUNT(*) as c FROM page_views').get() as { c: number }).c;

  const recentInquiries = db
    .prepare('SELECT id, reference_id, full_name, project_name, website_type, status, created_at FROM inquiries ORDER BY id DESC LIMIT 5')
    .all();

  const topPages = db
    .prepare('SELECT path, COUNT(*) as views FROM page_views GROUP BY path ORDER BY views DESC LIMIT 6')
    .all();

  const recentActivity = db
    .prepare('SELECT id, event_type, actor, ip_address, details, created_at FROM security_events ORDER BY id DESC LIMIT 8')
    .all();

  res.json({
    metrics: {
      totalProjects,
      publishedProjects,
      totalInquiries,
      newInquiries,
      totalVisitors,
      verifiedVisitors,
      totalServices,
      totalCreative,
      totalBlogPosts,
      totalViews,
    },
    recentInquiries,
    topPages,
    recentActivity,
  });
});

ownerRouter.get('/api/owner/config', requireUnlockedOwner, (_req, res) => {
  const saved = getSetting<typeof DEFAULT_SITE_CONFIG>('site_config', DEFAULT_SITE_CONFIG);
  res.json({ config: { ...DEFAULT_SITE_CONFIG, ...saved } });
});

ownerRouter.put('/api/owner/config', requireUnlockedOwner, (req: AuthenticatedOwnerReq, res) => {
  const incoming = req.body?.config;
  if (!incoming || typeof incoming !== 'object') {
    res.status(400).json({ error: 'Invalid configuration payload.' });
    return;
  }
  const current = getSetting<typeof DEFAULT_SITE_CONFIG>('site_config', DEFAULT_SITE_CONFIG);
  const merged = {
    ...DEFAULT_SITE_CONFIG,
    ...current,
    ...incoming,
  };
  setSetting('site_config', merged);
  logSecurityEvent('CONFIG_UPDATED', req.owner!.email, getClientIp(req), String(req.headers['user-agent'] || ''), 'Website settings updated');
  res.json({ ok: true, config: merged });
});

// --- Projects CRUD ---

ownerRouter.get('/api/owner/projects', requireUnlockedOwner, (_req, res) => {
  const rows = db.prepare('SELECT * FROM projects ORDER BY sort_order ASC, id DESC').all() as Array<Record<string, unknown>>;
  res.json({
    projects: rows.map((r) => ({
      ...r,
      tech_stack: JSON.parse(String(r.tech_stack || '[]')),
      gallery_urls: JSON.parse(String(r.gallery_urls || '[]')),
      featured: Boolean(r.featured),
      published: Boolean(r.published),
      is_case_study: Boolean(r.is_case_study),
    })),
  });
});

ownerRouter.post('/api/owner/projects', requireUnlockedOwner, (req, res) => {
  const b = req.body || {};
  const titleEn = String(b.title_en || '').trim();
  const titleHi = String(b.title_hi || titleEn).trim();
  if (!titleEn) {
    res.status(400).json({ error: 'Project title (English) is required.' });
    return;
  }
  const baseSlug = String(b.slug || titleEn)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const slug = `${baseSlug || 'project'}-${Date.now().toString(36).slice(-4)}`;
  const now = new Date().toISOString();

  const result = db
    .prepare(
      `INSERT INTO projects (
        slug, title_en, title_hi, category, summary_en, summary_hi,
        description_en, description_hi, challenge_en, challenge_hi,
        solution_en, solution_hi, tech_stack, image_url, gallery_urls,
        live_url, featured, published, is_case_study, sort_order, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      slug,
      titleEn,
      titleHi,
      String(b.category || 'Web Engineering').trim(),
      String(b.summary_en || '').trim(),
      String(b.summary_hi || b.summary_en || '').trim(),
      String(b.description_en || '').trim(),
      String(b.description_hi || b.description_en || '').trim(),
      String(b.challenge_en || '').trim(),
      String(b.challenge_hi || '').trim(),
      String(b.solution_en || '').trim(),
      String(b.solution_hi || '').trim(),
      JSON.stringify(Array.isArray(b.tech_stack) ? b.tech_stack : []),
      sanitizeUrl(b.image_url),
      JSON.stringify(Array.isArray(b.gallery_urls) ? b.gallery_urls.map(sanitizeUrl).filter(Boolean) : []),
      sanitizeUrl(b.live_url),
      b.featured ? 1 : 0,
      b.published === false ? 0 : 1,
      b.is_case_study ? 1 : 0,
      Number(b.sort_order || 0),
      now,
      now
    );

  res.status(201).json({ ok: true, id: Number(result.lastInsertRowid), slug });
});

ownerRouter.put('/api/owner/projects/:id', requireUnlockedOwner, (req, res) => {
  const id = Number(req.params.id);
  const b = req.body || {};
  const existing = db.prepare('SELECT id FROM projects WHERE id = ?').get(id);
  if (!existing) {
    res.status(404).json({ error: 'Project not found.' });
    return;
  }
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE projects SET
      title_en = ?, title_hi = ?, category = ?, summary_en = ?, summary_hi = ?,
      description_en = ?, description_hi = ?, challenge_en = ?, challenge_hi = ?,
      solution_en = ?, solution_hi = ?, tech_stack = ?, image_url = ?, gallery_urls = ?,
      live_url = ?, featured = ?, published = ?, is_case_study = ?, sort_order = ?, updated_at = ?
     WHERE id = ?`
  ).run(
    String(b.title_en || '').trim(),
    String(b.title_hi || b.title_en || '').trim(),
    String(b.category || 'Web Engineering').trim(),
    String(b.summary_en || '').trim(),
    String(b.summary_hi || b.summary_en || '').trim(),
    String(b.description_en || '').trim(),
    String(b.description_hi || b.description_en || '').trim(),
    String(b.challenge_en || '').trim(),
    String(b.challenge_hi || '').trim(),
    String(b.solution_en || '').trim(),
    String(b.solution_hi || '').trim(),
    JSON.stringify(Array.isArray(b.tech_stack) ? b.tech_stack : []),
    sanitizeUrl(b.image_url),
    JSON.stringify(Array.isArray(b.gallery_urls) ? b.gallery_urls.map(sanitizeUrl).filter(Boolean) : []),
    sanitizeUrl(b.live_url),
    b.featured ? 1 : 0,
    b.published ? 1 : 0,
    b.is_case_study ? 1 : 0,
    Number(b.sort_order || 0),
    now,
    id
  );
  res.json({ ok: true });
});

ownerRouter.delete('/api/owner/projects/:id', requireUnlockedOwner, (req, res) => {
  db.prepare('DELETE FROM projects WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// --- Services CRUD ---

ownerRouter.get('/api/owner/services', requireUnlockedOwner, (_req, res) => {
  const rows = db.prepare('SELECT * FROM services ORDER BY sort_order ASC, id DESC').all() as Array<Record<string, unknown>>;
  res.json({
    services: rows.map((r) => ({
      ...r,
      deliverables_en: JSON.parse(String(r.deliverables_en || '[]')),
      deliverables_hi: JSON.parse(String(r.deliverables_hi || '[]')),
      published: Boolean(r.published),
    })),
  });
});

ownerRouter.post('/api/owner/services', requireUnlockedOwner, (req, res) => {
  const b = req.body || {};
  const titleEn = String(b.title_en || '').trim();
  if (!titleEn) {
    res.status(400).json({ error: 'Service title is required.' });
    return;
  }
  const now = new Date().toISOString();
  const result = db
    .prepare(
      `INSERT INTO services (
        title_en, title_hi, summary_en, summary_hi, details_en, details_hi,
        deliverables_en, deliverables_hi, image_url, icon, published, sort_order, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      titleEn,
      String(b.title_hi || titleEn).trim(),
      String(b.summary_en || '').trim(),
      String(b.summary_hi || b.summary_en || '').trim(),
      String(b.details_en || '').trim(),
      String(b.details_hi || b.details_en || '').trim(),
      JSON.stringify(Array.isArray(b.deliverables_en) ? b.deliverables_en : []),
      JSON.stringify(Array.isArray(b.deliverables_hi) ? b.deliverables_hi : []),
      sanitizeUrl(b.image_url),
      String(b.icon || 'Layers').trim(),
      b.published === false ? 0 : 1,
      Number(b.sort_order || 0),
      now,
      now
    );
  res.status(201).json({ ok: true, id: Number(result.lastInsertRowid) });
});

ownerRouter.put('/api/owner/services/:id', requireUnlockedOwner, (req, res) => {
  const id = Number(req.params.id);
  const b = req.body || {};
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE services SET
      title_en = ?, title_hi = ?, summary_en = ?, summary_hi = ?, details_en = ?, details_hi = ?,
      deliverables_en = ?, deliverables_hi = ?, image_url = ?, icon = ?, published = ?, sort_order = ?, updated_at = ?
     WHERE id = ?`
  ).run(
    String(b.title_en || '').trim(),
    String(b.title_hi || b.title_en || '').trim(),
    String(b.summary_en || '').trim(),
    String(b.summary_hi || b.summary_en || '').trim(),
    String(b.details_en || '').trim(),
    String(b.details_hi || b.details_en || '').trim(),
    JSON.stringify(Array.isArray(b.deliverables_en) ? b.deliverables_en : []),
    JSON.stringify(Array.isArray(b.deliverables_hi) ? b.deliverables_hi : []),
    sanitizeUrl(b.image_url),
    String(b.icon || 'Layers').trim(),
    b.published ? 1 : 0,
    Number(b.sort_order || 0),
    now,
    id
  );
  res.json({ ok: true });
});

ownerRouter.delete('/api/owner/services/:id', requireUnlockedOwner, (req, res) => {
  db.prepare('DELETE FROM services WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// --- Creative Manager CRUD ---

ownerRouter.get('/api/owner/creative', requireUnlockedOwner, (_req, res) => {
  const rows = db.prepare('SELECT * FROM creative_works ORDER BY sort_order ASC, id DESC').all() as Array<Record<string, unknown>>;
  res.json({ works: rows.map((r) => ({ ...r, published: Boolean(r.published) })) });
});

ownerRouter.post('/api/owner/creative', requireUnlockedOwner, (req, res) => {
  const b = req.body || {};
  const titleEn = String(b.title_en || '').trim();
  if (!titleEn) {
    res.status(400).json({ error: 'Title is required.' });
    return;
  }
  const result = db
    .prepare(
      `INSERT INTO creative_works (title_en, title_hi, category, description_en, description_hi, image_url, published, sort_order, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      titleEn,
      String(b.title_hi || titleEn).trim(),
      String(b.category || 'Gallery').trim(),
      String(b.description_en || '').trim(),
      String(b.description_hi || b.description_en || '').trim(),
      sanitizeUrl(b.image_url),
      b.published === false ? 0 : 1,
      Number(b.sort_order || 0),
      new Date().toISOString()
    );
  res.status(201).json({ ok: true, id: Number(result.lastInsertRowid) });
});

ownerRouter.put('/api/owner/creative/:id', requireUnlockedOwner, (req, res) => {
  const id = Number(req.params.id);
  const b = req.body || {};
  db.prepare(
    `UPDATE creative_works SET title_en = ?, title_hi = ?, category = ?, description_en = ?, description_hi = ?, image_url = ?, published = ?, sort_order = ? WHERE id = ?`
  ).run(
    String(b.title_en || '').trim(),
    String(b.title_hi || b.title_en || '').trim(),
    String(b.category || 'Gallery').trim(),
    String(b.description_en || '').trim(),
    String(b.description_hi || b.description_en || '').trim(),
    sanitizeUrl(b.image_url),
    b.published ? 1 : 0,
    Number(b.sort_order || 0),
    id
  );
  res.json({ ok: true });
});

ownerRouter.delete('/api/owner/creative/:id', requireUnlockedOwner, (req, res) => {
  db.prepare('DELETE FROM creative_works WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// --- Blog Manager CRUD ---

ownerRouter.get('/api/owner/blog', requireUnlockedOwner, (_req, res) => {
  const rows = db.prepare('SELECT * FROM blog_posts ORDER BY id DESC').all() as Array<Record<string, unknown>>;
  res.json({ posts: rows.map((r) => ({ ...r, published: Boolean(r.published) })) });
});

ownerRouter.post('/api/owner/blog', requireUnlockedOwner, (req, res) => {
  const b = req.body || {};
  const titleEn = String(b.title_en || '').trim();
  if (!titleEn) {
    res.status(400).json({ error: 'Article title is required.' });
    return;
  }
  const baseSlug = String(b.slug || titleEn)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const slug = `${baseSlug || 'article'}-${Date.now().toString(36).slice(-4)}`;
  const now = new Date().toISOString();

  const result = db
    .prepare(
      `INSERT INTO blog_posts (
        slug, title_en, title_hi, excerpt_en, excerpt_hi, content_en, content_hi,
        category, image_url, seo_title, seo_description, published, published_at, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      slug,
      titleEn,
      String(b.title_hi || titleEn).trim(),
      String(b.excerpt_en || '').trim(),
      String(b.excerpt_hi || b.excerpt_en || '').trim(),
      String(b.content_en || '').trim(),
      String(b.content_hi || b.content_en || '').trim(),
      String(b.category || 'Technology').trim(),
      sanitizeUrl(b.image_url),
      String(b.seo_title || titleEn).trim(),
      String(b.seo_description || b.excerpt_en || '').trim(),
      b.published === false ? 0 : 1,
      now,
      now,
      now
    );

  res.status(201).json({ ok: true, id: Number(result.lastInsertRowid), slug });
});

ownerRouter.put('/api/owner/blog/:id', requireUnlockedOwner, (req, res) => {
  const id = Number(req.params.id);
  const b = req.body || {};
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE blog_posts SET
      title_en = ?, title_hi = ?, excerpt_en = ?, excerpt_hi = ?, content_en = ?, content_hi = ?,
      category = ?, image_url = ?, seo_title = ?, seo_description = ?, published = ?, updated_at = ?
     WHERE id = ?`
  ).run(
    String(b.title_en || '').trim(),
    String(b.title_hi || b.title_en || '').trim(),
    String(b.excerpt_en || '').trim(),
    String(b.excerpt_hi || b.excerpt_en || '').trim(),
    String(b.content_en || '').trim(),
    String(b.content_hi || b.content_en || '').trim(),
    String(b.category || 'Technology').trim(),
    sanitizeUrl(b.image_url),
    String(b.seo_title || '').trim(),
    String(b.seo_description || '').trim(),
    b.published ? 1 : 0,
    now,
    id
  );
  res.json({ ok: true });
});

ownerRouter.delete('/api/owner/blog/:id', requireUnlockedOwner, (req, res) => {
  db.prepare('DELETE FROM blog_posts WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// --- Client Inquiries Manager ---

const VALID_INQUIRY_STATUSES = [
  'New',
  'Reviewing',
  'Contacted',
  'Requirements Confirmed',
  'Quotation Sent',
  'Approved',
  'In Progress',
  'Testing',
  'Delivered',
  'Closed',
];

ownerRouter.get('/api/owner/inquiries', requireUnlockedOwner, (_req, res) => {
  const rows = db.prepare('SELECT * FROM inquiries ORDER BY id DESC').all() as Array<Record<string, unknown>>;
  res.json({
    inquiries: rows.map((r) => ({
      ...r,
      tech_requirements: JSON.parse(String(r.tech_requirements || '[]')),
    })),
  });
});

ownerRouter.patch('/api/owner/inquiries/:id', requireUnlockedOwner, (req, res) => {
  const id = Number(req.params.id);
  const status = String(req.body?.status || '').trim();
  const contactStatus = String(req.body?.contact_status || '').trim();
  const internalNotes = String(req.body?.internal_notes ?? '');

  if (status && !VALID_INQUIRY_STATUSES.includes(status)) {
    res.status(400).json({ error: 'Invalid inquiry status.' });
    return;
  }

  const existing = db.prepare('SELECT * FROM inquiries WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Inquiry not found.' });
    return;
  }

  db.prepare('UPDATE inquiries SET status = ?, contact_status = ?, internal_notes = ?, updated_at = ? WHERE id = ?').run(
    status || String(existing.status),
    contactStatus || String(existing.contact_status),
    internalNotes.slice(0, 4000),
    new Date().toISOString(),
    id
  );
  res.json({ ok: true });
});

ownerRouter.delete('/api/owner/inquiries/:id', requireUnlockedOwner, (req, res) => {
  db.prepare('DELETE FROM inquiries WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// --- Registered Visitors & Privacy Requests (Owner-Only) ---

ownerRouter.get('/api/owner/visitors', requireUnlockedOwner, (_req, res) => {
  const visitors = db
    .prepare(
      'SELECT id, full_name, mobile_number, email, email_verified, consent_timestamp, language_pref, created_at, last_login_at FROM visitors ORDER BY id DESC'
    )
    .all();
  const deletionRequests = db.prepare('SELECT * FROM data_deletion_requests ORDER BY id DESC').all();
  res.json({ visitors, deletionRequests });
});

ownerRouter.delete('/api/owner/visitors/:id', requireUnlockedOwner, (req: AuthenticatedOwnerReq, res) => {
  const id = Number(req.params.id);
  const visitor = db.prepare('SELECT email FROM visitors WHERE id = ?').get(id) as { email: string } | undefined;
  db.prepare('DELETE FROM visitors WHERE id = ?').run(id);
  if (visitor) {
    db.prepare("UPDATE data_deletion_requests SET status = 'Completed' WHERE email = ?").run(visitor.email);
    logSecurityEvent('VISITOR_DELETED', req.owner!.email, getClientIp(req), String(req.headers['user-agent'] || ''), `Deleted visitor ${visitor.email}`);
  }
  res.json({ ok: true });
});

// --- Security Manager ---

ownerRouter.get('/api/owner/security', requireUnlockedOwner, (req: AuthenticatedOwnerReq, res) => {
  const sessions = db
    .prepare('SELECT token_hash, ip_address, user_agent, is_locked, reauth_verified_at, last_activity_at, created_at, expires_at FROM owner_sessions ORDER BY created_at DESC')
    .all() as Array<Record<string, unknown>>;

  const events = db.prepare('SELECT * FROM security_events ORDER BY id DESC LIMIT 60').all();

  res.json({
    totpEnabled: Boolean(req.owner!.totp_enabled),
    envOverrideActive: Boolean(getEnvOwnerCredentials()),
    sessions: sessions.map((s) => ({
      id: String(s.token_hash).slice(0, 12),
      ipAddress: s.ip_address,
      userAgent: s.user_agent,
      isLocked: Boolean(s.is_locked),
      isCurrent: s.token_hash === req.ownerSession!.token_hash,
      lastActivityAt: s.last_activity_at,
      createdAt: s.created_at,
      expiresAt: s.expires_at,
    })),
    events,
  });
});

ownerRouter.post('/api/owner/security/revoke-session', requireUnlockedOwner, (req: AuthenticatedOwnerReq, res) => {
  const sessionPrefix = String(req.body?.sessionId || '').trim();
  if (sessionPrefix.length < 8) {
    res.status(400).json({ error: 'Invalid session ID.' });
    return;
  }
  db.prepare('DELETE FROM owner_sessions WHERE substr(token_hash, 1, 12) = ?').run(sessionPrefix);
  logSecurityEvent('OWNER_SESSION_REVOKED', req.owner!.email, getClientIp(req), String(req.headers['user-agent'] || ''), `Revoked ${sessionPrefix}`);
  res.json({ ok: true });
});

ownerRouter.post('/api/owner/security/change-password', requireUnlockedOwner, (req: AuthenticatedOwnerReq, res) => {
  if (getEnvOwnerCredentials()) {
    res.status(400).json({ error: 'Owner password is managed by environment variables (OWNER_PASSWORD). Update it in deployment secrets.' });
    return;
  }
  const currentPassword = String(req.body?.currentPassword || '');
  const newPassword = String(req.body?.newPassword || '');

  if (!verifyPassword(currentPassword, req.owner!.password_hash)) {
    res.status(401).json({ error: 'Current password is incorrect.' });
    return;
  }
  if (newPassword.length < 10) {
    res.status(400).json({ error: 'New password must be at least 10 characters.' });
    return;
  }

  db.prepare('UPDATE owner_account SET password_hash = ?, updated_at = ? WHERE id = 1').run(
    hashPassword(newPassword),
    new Date().toISOString()
  );
  // Revoke all other sessions
  db.prepare('DELETE FROM owner_sessions WHERE token_hash != ?').run(req.ownerSession!.token_hash);
  logSecurityEvent('OWNER_PASSWORD_CHANGED', req.owner!.email, getClientIp(req), String(req.headers['user-agent'] || ''), 'Password updated');
  res.json({ ok: true });
});

ownerRouter.post('/api/owner/security/2fa/setup', requireUnlockedOwner, (req: AuthenticatedOwnerReq, res) => {
  const secret = generateTotpSecret();
  db.prepare('UPDATE owner_account SET totp_secret = ?, updated_at = ? WHERE id = 1').run(secret, new Date().toISOString());
  const label = encodeURIComponent(`AryanDangiPortfolio:${req.owner!.email}`);
  const otpauthUri = `otpauth://totp/${label}?secret=${secret}&issuer=AryanDangiPortfolio`;
  res.json({ secret, otpauthUri });
});

ownerRouter.post('/api/owner/security/2fa/verify', requireUnlockedOwner, (req: AuthenticatedOwnerReq, res) => {
  const code = String(req.body?.code || '').trim();
  const owner = getOwnerAccount();
  if (!owner || !owner.totp_secret) {
    res.status(400).json({ error: 'Generate a 2FA secret first.' });
    return;
  }
  if (!verifyTotp(owner.totp_secret, code)) {
    res.status(400).json({ error: 'Invalid 6-digit authenticator code.' });
    return;
  }
  db.prepare('UPDATE owner_account SET totp_enabled = 1, updated_at = ? WHERE id = 1').run(new Date().toISOString());
  logSecurityEvent('OWNER_2FA_ENABLED', owner.email, getClientIp(req), String(req.headers['user-agent'] || ''), 'TOTP enabled');
  res.json({ ok: true, totpEnabled: true });
});

ownerRouter.post('/api/owner/security/2fa/disable', requireUnlockedOwner, (req: AuthenticatedOwnerReq, res) => {
  const password = String(req.body?.password || '');
  if (!verifyOwnerCredentials(req.owner!.email, password)) {
    res.status(401).json({ error: 'Password verification failed.' });
    return;
  }
  db.prepare("UPDATE owner_account SET totp_enabled = 0, totp_secret = '', updated_at = ? WHERE id = 1").run(new Date().toISOString());
  logSecurityEvent('OWNER_2FA_DISABLED', req.owner!.email, getClientIp(req), String(req.headers['user-agent'] || ''), 'TOTP disabled');
  res.json({ ok: true, totpEnabled: false });
});

// --- Secure Image File Upload (Disk storage, never Base64 in DB) ---

ownerRouter.post('/api/owner/upload', requireUnlockedOwner, (req, res) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      res.status(400).json({ error: err.message || 'Upload failed.' });
      return;
    }
    if (!req.file) {
      res.status(400).json({ error: 'No image file provided.' });
      return;
    }
    res.status(201).json({
      ok: true,
      url: `/uploads/${req.file.filename}`,
      filename: req.file.filename,
      size: req.file.size,
    });
  });
});

// --- Backup & Export ---

ownerRouter.get('/api/owner/backup', requireUnlockedOwner, (req: AuthenticatedOwnerReq, res) => {
  const payload = {
    exportedAt: new Date().toISOString(),
    siteConfig: getSetting('site_config', DEFAULT_SITE_CONFIG),
    projects: db.prepare('SELECT * FROM projects').all(),
    services: db.prepare('SELECT * FROM services').all(),
    creativeWorks: db.prepare('SELECT * FROM creative_works').all(),
    blogPosts: db.prepare('SELECT * FROM blog_posts').all(),
    inquiries: db.prepare('SELECT * FROM inquiries').all(),
    visitors: db
      .prepare('SELECT id, full_name, mobile_number, email, email_verified, consent_timestamp, created_at FROM visitors')
      .all(),
  };

  logSecurityEvent('BACKUP_EXPORTED', req.owner!.email, getClientIp(req), String(req.headers['user-agent'] || ''), 'JSON backup downloaded');
  res.setHeader('Content-Disposition', `attachment; filename="aryan-dangi-backup-${new Date().toISOString().slice(0, 10)}.json"`);
  res.json(payload);
});
