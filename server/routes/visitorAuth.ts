import { Router, type Request } from 'express';
import { db, logSecurityEvent } from '../db.ts';
import { sendVerificationEmail } from '../mailer.ts';
import {
  checkRateLimit,
  clearAuthCookie,
  generateToken,
  generateVerificationCode,
  getClientIp,
  hashPassword,
  hashToken,
  setAuthCookie,
  validateEmail,
  validatePhone,
  verifyPassword,
} from '../security.ts';

export const visitorAuthRouter = Router();

const VISITOR_COOKIE = 'ad_visitor_session';
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

interface VisitorRecord {
  id: number;
  full_name: string;
  mobile_number: string;
  email: string;
  password_hash: string;
  email_verified: number;
  language_pref: string;
  created_at: string;
}

function extractVisitorToken(req: Request): string {
  const cookieToken = req.cookies?.[VISITOR_COOKIE];
  if (typeof cookieToken === 'string' && cookieToken.length > 0) return cookieToken;
  const auth = req.headers.authorization;
  if (typeof auth === 'string' && auth.startsWith('Bearer ')) {
    return auth.slice(7).trim();
  }
  return '';
}

function getAuthenticatedVisitor(req: Request): VisitorRecord | null {
  const token = extractVisitorToken(req);
  if (!token) return null;
  const tokenHash = hashToken(token);
  const now = new Date().toISOString();
  const session = db
    .prepare('SELECT visitor_id, expires_at FROM visitor_sessions WHERE token_hash = ?')
    .get(tokenHash) as { visitor_id: number; expires_at: string } | undefined;

  if (!session || session.expires_at < now) {
    if (session) {
      db.prepare('DELETE FROM visitor_sessions WHERE token_hash = ?').run(tokenHash);
    }
    return null;
  }

  const visitor = db.prepare('SELECT * FROM visitors WHERE id = ?').get(session.visitor_id) as VisitorRecord | undefined;
  return visitor || null;
}

function publicVisitorShape(v: VisitorRecord) {
  return {
    id: v.id,
    fullName: v.full_name,
    email: v.email,
    mobileNumber: v.mobile_number,
    emailVerified: Boolean(v.email_verified),
    languagePref: v.language_pref,
    createdAt: v.created_at,
  };
}

visitorAuthRouter.get('/api/auth/me', (req, res) => {
  const visitor = getAuthenticatedVisitor(req);
  if (!visitor) {
    res.json({ authenticated: false, visitor: null });
    return;
  }
  res.json({
    authenticated: true,
    visitor: publicVisitorShape(visitor),
  });
});

visitorAuthRouter.post('/api/auth/register', async (req, res) => {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`visitor-register:${ip}`, 10, 15 * 60 * 1000);
  if (!limit.allowed) {
    res.status(429).json({ error: `Too many attempts. Try again in ${limit.retryAfterSec}s.` });
    return;
  }

  const fullName = String(req.body?.fullName || '').trim();
  const mobileNumber = String(req.body?.mobileNumber || '').trim();
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  const consentAccepted = Boolean(req.body?.consentAccepted);
  const languagePref = req.body?.languagePref === 'hi' ? 'hi' : 'en';

  if (fullName.length < 2 || fullName.length > 100) {
    res.status(400).json({ error: 'Please enter your full name.' });
    return;
  }
  if (!validatePhone(mobileNumber)) {
    res.status(400).json({ error: 'Please enter a valid mobile number (10-15 digits).' });
    return;
  }
  if (!validateEmail(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({ error: 'Password must be at least 8 characters long.' });
    return;
  }
  if (!consentAccepted) {
    res.status(400).json({ error: 'Privacy consent is required before registration.' });
    return;
  }

  const existing = db.prepare('SELECT id, email_verified FROM visitors WHERE email = ?').get(email) as
    | { id: number; email_verified: number }
    | undefined;
  if (existing) {
    res.status(409).json({
      error: 'An account with this email already exists. Please sign in as a returning visitor.',
      existingAccount: true,
    });
    return;
  }

  const now = new Date().toISOString();
  const passwordHash = hashPassword(password);

  const result = db
    .prepare(
      `INSERT INTO visitors (full_name, mobile_number, email, password_hash, email_verified, consent_accepted, consent_timestamp, language_pref, created_at)
       VALUES (?, ?, ?, ?, 0, 1, ?, ?, ?)`
    )
    .run(fullName, mobileNumber, email, passwordHash, now, languagePref, now);

  const visitorId = Number(result.lastInsertRowid);
  const code = generateVerificationCode();
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

  db.prepare(
    'INSERT INTO email_verifications (visitor_id, email, code_hash, expires_at, used, created_at) VALUES (?, ?, ?, ?, 0, ?)'
  ).run(visitorId, email, hashToken(code), expiresAt, now);

  const mailResult = await sendVerificationEmail(email, fullName, code);
  logSecurityEvent('VISITOR_REGISTERED', email, ip, String(req.headers['user-agent'] || ''), 'Pending email verification');

  res.status(201).json({
    ok: true,
    requiresVerification: true,
    email,
    sentViaSmtp: mailResult.sentViaSmtp,
    previewCode: mailResult.previewCode,
  });
});

visitorAuthRouter.post('/api/auth/verify-email', (req, res) => {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`visitor-verify:${ip}`, 12, 15 * 60 * 1000);
  if (!limit.allowed) {
    res.status(429).json({ error: `Too many verification attempts. Try again in ${limit.retryAfterSec}s.` });
    return;
  }

  const email = String(req.body?.email || '').trim().toLowerCase();
  const code = String(req.body?.code || '').trim();

  if (!validateEmail(email) || !/^\d{6}$/.test(code)) {
    res.status(400).json({ error: 'Please provide a valid email and 6-digit verification code.' });
    return;
  }

  const visitor = db.prepare('SELECT * FROM visitors WHERE email = ?').get(email) as VisitorRecord | undefined;
  if (!visitor) {
    res.status(404).json({ error: 'Account not found.' });
    return;
  }

  const now = new Date().toISOString();
  const codeHash = hashToken(code);
  const record = db
    .prepare(
      'SELECT id FROM email_verifications WHERE visitor_id = ? AND code_hash = ? AND used = 0 AND expires_at >= ? ORDER BY id DESC LIMIT 1'
    )
    .get(visitor.id, codeHash, now) as { id: number } | undefined;

  if (!record) {
    res.status(400).json({ error: 'Invalid or expired verification code.' });
    return;
  }

  db.prepare('UPDATE email_verifications SET used = 1 WHERE id = ?').run(record.id);
  db.prepare('UPDATE visitors SET email_verified = 1, last_login_at = ? WHERE id = ?').run(now, visitor.id);

  const token = generateToken(32);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
  db.prepare(
    'INSERT INTO visitor_sessions (token_hash, visitor_id, ip_address, user_agent, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(hashToken(token), visitor.id, ip, String(req.headers['user-agent'] || '').slice(0, 250), now, expiresAt);

  setAuthCookie(res, VISITOR_COOKIE, token, SESSION_TTL_MS);
  logSecurityEvent('VISITOR_VERIFIED', email, ip, String(req.headers['user-agent'] || ''), 'Email verified & logged in');

  res.json({
    ok: true,
    token,
    visitor: publicVisitorShape({ ...visitor, email_verified: 1 }),
  });
});

visitorAuthRouter.post('/api/auth/resend-code', async (req, res) => {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`visitor-resend:${ip}`, 5, 10 * 60 * 1000);
  if (!limit.allowed) {
    res.status(429).json({ error: `Please wait ${limit.retryAfterSec}s before requesting another code.` });
    return;
  }

  const email = String(req.body?.email || '').trim().toLowerCase();
  const visitor = db.prepare('SELECT * FROM visitors WHERE email = ?').get(email) as VisitorRecord | undefined;
  if (!visitor) {
    res.status(404).json({ error: 'Account not found.' });
    return;
  }
  if (visitor.email_verified) {
    res.status(400).json({ error: 'This email is already verified. Please sign in.' });
    return;
  }

  const code = generateVerificationCode();
  const now = new Date().toISOString();
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();
  db.prepare('UPDATE email_verifications SET used = 1 WHERE visitor_id = ?').run(visitor.id);
  db.prepare(
    'INSERT INTO email_verifications (visitor_id, email, code_hash, expires_at, used, created_at) VALUES (?, ?, ?, ?, 0, ?)'
  ).run(visitor.id, email, hashToken(code), expiresAt, now);

  const mailResult = await sendVerificationEmail(email, visitor.full_name, code);
  res.json({
    ok: true,
    sentViaSmtp: mailResult.sentViaSmtp,
    previewCode: mailResult.previewCode,
  });
});

visitorAuthRouter.post('/api/auth/login', async (req, res) => {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`visitor-login:${ip}`, 10, 15 * 60 * 1000);
  if (!limit.allowed) {
    res.status(429).json({ error: `Too many login attempts. Try again in ${limit.retryAfterSec}s.` });
    return;
  }

  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  const visitor = db.prepare('SELECT * FROM visitors WHERE email = ?').get(email) as VisitorRecord | undefined;
  if (!visitor || !verifyPassword(password, visitor.password_hash)) {
    logSecurityEvent('VISITOR_LOGIN_FAILED', email || 'unknown', ip, String(req.headers['user-agent'] || ''), 'Invalid credentials');
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  if (!visitor.email_verified) {
    const code = generateVerificationCode();
    const now = new Date().toISOString();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();
    db.prepare('UPDATE email_verifications SET used = 1 WHERE visitor_id = ?').run(visitor.id);
    db.prepare(
      'INSERT INTO email_verifications (visitor_id, email, code_hash, expires_at, used, created_at) VALUES (?, ?, ?, ?, 0, ?)'
    ).run(visitor.id, email, hashToken(code), expiresAt, now);
    const mailResult = await sendVerificationEmail(email, visitor.full_name, code);

    res.status(403).json({
      error: 'Please verify your email address before signing in.',
      requiresVerification: true,
      email,
      sentViaSmtp: mailResult.sentViaSmtp,
      previewCode: mailResult.previewCode,
    });
    return;
  }

  const now = new Date().toISOString();
  const token = generateToken(32);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();

  db.prepare('UPDATE visitors SET last_login_at = ? WHERE id = ?').run(now, visitor.id);
  db.prepare(
    'INSERT INTO visitor_sessions (token_hash, visitor_id, ip_address, user_agent, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(hashToken(token), visitor.id, ip, String(req.headers['user-agent'] || '').slice(0, 250), now, expiresAt);

  setAuthCookie(res, VISITOR_COOKIE, token, SESSION_TTL_MS);
  logSecurityEvent('VISITOR_LOGIN', email, ip, String(req.headers['user-agent'] || ''), 'Authenticated');

  res.json({
    ok: true,
    token,
    visitor: publicVisitorShape(visitor),
  });
});

visitorAuthRouter.post('/api/auth/logout', (req, res) => {
  const token = extractVisitorToken(req);
  if (token) {
    db.prepare('DELETE FROM visitor_sessions WHERE token_hash = ?').run(hashToken(token));
  }
  clearAuthCookie(res, VISITOR_COOKIE);
  res.json({ ok: true });
});

visitorAuthRouter.post('/api/auth/data-deletion-request', (req, res) => {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`data-deletion:${ip}`, 5, 30 * 60 * 1000);
  if (!limit.allowed) {
    res.status(429).json({ error: `Please wait ${limit.retryAfterSec}s before submitting another request.` });
    return;
  }

  const visitor = getAuthenticatedVisitor(req);
  const email = visitor ? visitor.email : String(req.body?.email || '').trim().toLowerCase();
  const reason = String(req.body?.reason || '').trim().slice(0, 1000);

  if (!validateEmail(email)) {
    res.status(400).json({ error: 'Please provide a valid email address.' });
    return;
  }

  db.prepare(
    'INSERT INTO data_deletion_requests (visitor_id, email, reason, status, created_at) VALUES (?, ?, ?, ?, ?)'
  ).run(visitor?.id || null, email, reason, 'Pending', new Date().toISOString());

  logSecurityEvent('DATA_DELETION_REQUESTED', email, ip, String(req.headers['user-agent'] || ''), 'Privacy request logged');
  res.status(201).json({ ok: true });
});
