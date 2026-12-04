import { Router } from 'express';
import { db, getSetting, logSecurityEvent } from '../db.ts';
import { DEFAULT_SITE_CONFIG } from '../seed.ts';
import {
  checkRateLimit,
  generateInquiryReferenceId,
  getClientIp,
  sanitizeUrl,
  validateEmail,
  validatePhone,
} from '../security.ts';

export const publicRouter = Router();

function getMergedConfig() {
  const saved = getSetting<typeof DEFAULT_SITE_CONFIG>('site_config', DEFAULT_SITE_CONFIG);
  return {
    ...DEFAULT_SITE_CONFIG,
    ...saved,
    general: { ...DEFAULT_SITE_CONFIG.general, ...(saved?.general || {}) },
    appearance: { ...DEFAULT_SITE_CONFIG.appearance, ...(saved?.appearance || {}) },
    homepage: {
      ...DEFAULT_SITE_CONFIG.homepage,
      ...(saved?.homepage || {}),
      visibleSections: {
        ...DEFAULT_SITE_CONFIG.homepage.visibleSections,
        ...(saved?.homepage?.visibleSections || {}),
      },
    },
    about: { ...DEFAULT_SITE_CONFIG.about, ...(saved?.about || {}) },
    studio: { ...DEFAULT_SITE_CONFIG.studio, ...(saved?.studio || {}) },
    contact: { ...DEFAULT_SITE_CONFIG.contact, ...(saved?.contact || {}) },
    seo: {
      ...DEFAULT_SITE_CONFIG.seo,
      ...(saved?.seo || {}),
      pageMeta: {
        ...DEFAULT_SITE_CONFIG.seo.pageMeta,
        ...(saved?.seo?.pageMeta || {}),
      },
    },
    navigation: { ...DEFAULT_SITE_CONFIG.navigation, ...(saved?.navigation || {}) },
  };
}

function formatProject(row: Record<string, unknown>) {
  return {
    ...row,
    tech_stack: safeJsonArray(row.tech_stack),
    gallery_urls: safeJsonArray(row.gallery_urls),
    featured: Boolean(row.featured),
    published: Boolean(row.published),
    is_case_study: Boolean(row.is_case_study),
  };
}

function formatService(row: Record<string, unknown>) {
  return {
    ...row,
    deliverables_en: safeJsonArray(row.deliverables_en),
    deliverables_hi: safeJsonArray(row.deliverables_hi),
    published: Boolean(row.published),
  };
}

function safeJsonArray(val: unknown): string[] {
  if (Array.isArray(val)) return val.map(String);
  if (typeof val !== 'string') return [];
  try {
    const parsed = JSON.parse(val);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

publicRouter.get('/api/public/bootstrap', (_req, res) => {
  const config = getMergedConfig();

  // Strictly respect public visibility toggles — never expose private numbers when disabled
  const publicContact = {
    whatsappNumber: config.contact.publicWhatsappEnabled ? config.contact.whatsappNumber : '',
    mobileNumber: config.contact.publicCallEnabled ? config.contact.mobileNumber : '',
    email: config.contact.publicEmailEnabled ? config.contact.email : '',
    publicWhatsappEnabled: Boolean(config.contact.publicWhatsappEnabled),
    publicCallEnabled: Boolean(config.contact.publicCallEnabled),
    publicEmailEnabled: Boolean(config.contact.publicEmailEnabled),
    locationEn: config.contact.locationEn,
    locationHi: config.contact.locationHi,
    socialLinks: (config.contact.socialLinks || [])
      .map((s) => ({ label: String(s.label || '').trim(), url: sanitizeUrl(s.url) }))
      .filter((s) => s.label && s.url),
  };

  const projects = db
    .prepare('SELECT * FROM projects WHERE published = 1 ORDER BY sort_order ASC, id DESC')
    .all()
    .map((r) => formatProject(r as Record<string, unknown>));

  const services = db
    .prepare('SELECT * FROM services WHERE published = 1 ORDER BY sort_order ASC, id DESC')
    .all()
    .map((r) => formatService(r as Record<string, unknown>));

  const creativeWorks = db
    .prepare('SELECT * FROM creative_works WHERE published = 1 ORDER BY sort_order ASC, id DESC')
    .all()
    .map((r) => ({ ...(r as Record<string, unknown>), published: Boolean((r as Record<string, unknown>).published) }));

  const blogPosts = db
    .prepare('SELECT * FROM blog_posts WHERE published = 1 ORDER BY published_at DESC, id DESC')
    .all()
    .map((r) => ({ ...(r as Record<string, unknown>), published: Boolean((r as Record<string, unknown>).published) }));

  res.json({
    config: {
      ...config,
      contact: publicContact,
    },
    projects,
    services,
    creativeWorks,
    blogPosts,
  });
});

publicRouter.get('/api/public/projects/:slug', (req, res) => {
  const row = db
    .prepare('SELECT * FROM projects WHERE slug = ? AND published = 1')
    .get(String(req.params.slug || '')) as Record<string, unknown> | undefined;
  if (!row) {
    res.status(404).json({ error: 'Project not found' });
    return;
  }
  res.json({ project: formatProject(row) });
});

publicRouter.get('/api/public/blog/:slug', (req, res) => {
  const row = db
    .prepare('SELECT * FROM blog_posts WHERE slug = ? AND published = 1')
    .get(String(req.params.slug || '')) as Record<string, unknown> | undefined;
  if (!row) {
    res.status(404).json({ error: 'Article not found' });
    return;
  }
  res.json({ post: { ...row, published: Boolean(row.published) } });
});

publicRouter.post('/api/public/track-view', (req, res) => {
  const rawPath = typeof req.body?.path === 'string' ? req.body.path.slice(0, 120) : '/';
  if (rawPath.startsWith('/owner-vault')) {
    res.json({ ok: true });
    return;
  }
  db.prepare('INSERT INTO page_views (path, created_at) VALUES (?, ?)').run(rawPath, new Date().toISOString());
  res.json({ ok: true });
});

publicRouter.post('/api/inquiries', (req, res) => {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`inquiry:${ip}`, 8, 15 * 60 * 1000);
  if (!limit.allowed) {
    res.status(429).json({
      error: `Too many inquiry submissions. Please wait ${limit.retryAfterSec} seconds before trying again.`,
    });
    return;
  }

  const body = req.body || {};

  // Honeypot spam protection
  if (typeof body.companyWebsiteTrap === 'string' && body.companyWebsiteTrap.trim().length > 0) {
    logSecurityEvent('INQUIRY_SPAM_BLOCKED', 'visitor', ip, String(req.headers['user-agent'] || ''), 'Honeypot triggered');
    res.status(400).json({ error: 'Unable to process submission.' });
    return;
  }

  const fullName = String(body.fullName || '').trim();
  const mobileNumber = String(body.mobileNumber || '').trim();
  const whatsappNumber = String(body.whatsappNumber || '').trim();
  const email = String(body.email || '').trim().toLowerCase();
  const projectName = String(body.projectName || '').trim();
  const businessName = String(body.businessName || '').trim();
  const industry = String(body.industry || '').trim();
  const websiteType = String(body.websiteType || '').trim();
  const mainPurpose = String(body.mainPurpose || '').trim();
  const detailedDescription = String(body.detailedDescription || '').trim();
  const techRequirements = Array.isArray(body.techRequirements)
    ? body.techRequirements.map((x: unknown) => String(x).trim()).filter(Boolean).slice(0, 20)
    : [];
  const customFeatures = String(body.customFeatures || '').trim();
  const preferredLanguage = String(body.preferredLanguage || 'English').trim();
  const estimatedBudget = String(body.estimatedBudget || '').trim();
  const expectedTimeline = String(body.expectedTimeline || '').trim();
  const additionalRequirements = String(body.additionalRequirements || '').trim();

  const errors: Record<string, string> = {};
  if (fullName.length < 2 || fullName.length > 120) errors.fullName = 'Please enter a valid full name.';
  if (!validatePhone(mobileNumber)) errors.mobileNumber = 'Please enter a valid 10 to 15 digit mobile number.';
  if (whatsappNumber && !validatePhone(whatsappNumber)) {
    errors.whatsappNumber = 'Please enter a valid WhatsApp number.';
  }
  if (!validateEmail(email)) errors.email = 'Please enter a valid email address.';
  if (projectName.length < 2 || projectName.length > 160) errors.projectName = 'Please provide a project or website name.';
  if (!websiteType) errors.websiteType = 'Please select the type of website or system required.';
  if (mainPurpose.length < 5) errors.mainPurpose = 'Please describe the main purpose of the project.';
  if (detailedDescription.length < 15) errors.detailedDescription = 'Please share at least 15 characters describing your project.';

  if (Object.keys(errors).length > 0) {
    res.status(400).json({ error: 'Please review the highlighted fields.', fieldErrors: errors });
    return;
  }

  const referenceId = generateInquiryReferenceId();
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO inquiries (
      reference_id, full_name, mobile_number, whatsapp_number, email,
      project_name, business_name, industry, website_type, main_purpose,
      detailed_description, tech_requirements, custom_features, preferred_language,
      estimated_budget, expected_timeline, additional_requirements,
      status, contact_status, internal_notes, ip_address, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New', 'Not Contacted', '', ?, ?, ?)
  `).run(
    referenceId,
    fullName.slice(0, 120),
    mobileNumber.slice(0, 25),
    (whatsappNumber || mobileNumber).slice(0, 25),
    email.slice(0, 160),
    projectName.slice(0, 160),
    businessName.slice(0, 160),
    industry.slice(0, 120),
    websiteType.slice(0, 120),
    mainPurpose.slice(0, 500),
    detailedDescription.slice(0, 4000),
    JSON.stringify(techRequirements),
    customFeatures.slice(0, 2000),
    preferredLanguage.slice(0, 40),
    estimatedBudget.slice(0, 80),
    expectedTimeline.slice(0, 80),
    additionalRequirements.slice(0, 2000),
    ip,
    now,
    now
  );

  logSecurityEvent('INQUIRY_SUBMITTED', email, ip, String(req.headers['user-agent'] || ''), `Ref ${referenceId}`);

  res.status(201).json({
    ok: true,
    referenceId,
    submittedAt: now,
  });
});

publicRouter.get('/sitemap.xml', (req, res) => {
  const config = getMergedConfig();
  if (!config.seo.sitemapEnabled) {
    res.status(404).type('text/plain').send('Sitemap disabled');
    return;
  }

  const baseUrl =
    (config.seo.canonicalBaseUrl || process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/+$/, '');

  const staticPaths = [
    '/',
    '/about',
    '/journey',
    '/skills',
    '/projects',
    '/services',
    '/studio',
    '/creative',
    '/case-studies',
    '/insights',
    '/contact',
    '/privacy-policy',
    '/terms-and-conditions',
  ];

  const projects = db.prepare('SELECT slug, updated_at FROM projects WHERE published = 1').all() as Array<{
    slug: string;
    updated_at: string;
  }>;
  const posts = db.prepare('SELECT slug, updated_at FROM blog_posts WHERE published = 1').all() as Array<{
    slug: string;
    updated_at: string;
  }>;

  const urls = [
    ...staticPaths.map((p) => ({ loc: `${baseUrl}${p}`, lastmod: new Date().toISOString().split('T')[0] })),
    ...projects.map((p) => ({ loc: `${baseUrl}/projects/${p.slug}`, lastmod: p.updated_at.split('T')[0] })),
    ...posts.map((p) => ({ loc: `${baseUrl}/insights/${p.slug}`, lastmod: p.updated_at.split('T')[0] })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url>\n    <loc>${u.loc.replace(/&/g, '&amp;')}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n  </url>`).join('\n')}
</urlset>`;

  res.type('application/xml').send(xml);
});

publicRouter.get('/robots.txt', (req, res) => {
  const config = getMergedConfig();
  const baseUrl =
    (config.seo.canonicalBaseUrl || process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/+$/, '');

  const lines = [
    'User-agent: *',
    config.seo.robotsAllowIndexing ? 'Allow: /' : 'Disallow: /',
    'Disallow: /owner-vault',
    'Disallow: /api/owner',
    'Disallow: /api/auth',
    config.seo.sitemapEnabled ? `Sitemap: ${baseUrl}/sitemap.xml` : '',
  ].filter(Boolean);

  res.type('text/plain').send(lines.join('\n') + '\n');
});
