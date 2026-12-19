import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { DEFAULT_SITE_CONTENT } from './src/lib/defaultData.ts';
import { cleanText, sanitizeHexColor, sanitizeSafeUrl } from './src/lib/validation.ts';
import type {
  AdminOverview,
  ContactMessage,
  GalleryItem,
  MediaItem,
  MenuItem,
  Order,
  OrderStatus,
  SiteContent,
} from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(__dirname, 'data');
const DB_FILE = path.resolve(DATA_DIR, 'rehan-momo-db.json');
const UPLOADS_DIR = path.resolve(__dirname, 'uploads');
const DIST_DIR = path.resolve(__dirname, 'dist');

// Ephemeral in-memory fallback ensures sessions cannot be forged with a hardcoded secret.
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

const VALID_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Preparing',
  'Ready',
  'Completed',
  'Cancelled',
];

interface StoredAdminAuth {
  email: string;
  passwordHash: string;
  passwordSalt: string;
  claimedAt: string;
}

interface DatabaseSchema {
  version: number;
  site: SiteContent;
  orders: Order[];
  messages: ContactMessage[];
  orderSeq: number;
  adminAuth: StoredAdminAuth | null;
}

function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function cloneDefaultDb(): DatabaseSchema {
  return {
    version: 1,
    site: structuredClone(DEFAULT_SITE_CONTENT),
    orders: [],
    messages: [],
    orderSeq: 1001,
    adminAuth: null,
  };
}

let db: DatabaseSchema = loadDatabase();

function loadDatabase(): DatabaseSchema {
  ensureDir(DATA_DIR);
  ensureDir(UPLOADS_DIR);
  if (!fs.existsSync(DB_FILE)) {
    const fresh = cloneDefaultDb();
    persistDatabase(fresh);
    return fresh;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
    const defaults = cloneDefaultDb();
    return {
      version: 1,
      site: {
        ...defaults.site,
        ...(parsed.site || {}),
        appearance: { ...defaults.site.appearance, ...(parsed.site?.appearance || {}) },
        home: { ...defaults.site.home, ...(parsed.site?.home || {}) },
        menuPage: { ...defaults.site.menuPage, ...(parsed.site?.menuPage || {}) },
        about: { ...defaults.site.about, ...(parsed.site?.about || {}) },
        contact: { ...defaults.site.contact, ...(parsed.site?.contact || {}) },
        footer: { ...defaults.site.footer, ...(parsed.site?.footer || {}) },
        seo: { ...defaults.site.seo, ...(parsed.site?.seo || {}) },
        navigation: Array.isArray(parsed.site?.navigation)
          ? parsed.site.navigation
          : defaults.site.navigation,
        menuItems: Array.isArray(parsed.site?.menuItems)
          ? parsed.site.menuItems
          : defaults.site.menuItems,
        gallery: Array.isArray(parsed.site?.gallery)
          ? parsed.site.gallery
          : defaults.site.gallery,
        media: Array.isArray(parsed.site?.media) ? parsed.site.media : defaults.site.media,
      },
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
      orderSeq: typeof parsed.orderSeq === 'number' && parsed.orderSeq >= 1000 ? parsed.orderSeq : 1001,
      adminAuth: parsed.adminAuth || null,
    };
  } catch {
    const fresh = cloneDefaultDb();
    persistDatabase(fresh);
    return fresh;
  }
}

function persistDatabase(nextDb: DatabaseSchema) {
  ensureDir(DATA_DIR);
  const tmpFile = `${DB_FILE}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(nextDb, null, 2), 'utf-8');
  fs.renameSync(tmpFile, DB_FILE);
}

function saveDb() {
  persistDatabase(db);
}

function hashPassword(password: string, saltHex?: string) {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

function verifySecretString(input: string, expected: string): boolean {
  const a = Buffer.from(input, 'utf-8');
  const b = Buffer.from(expected, 'utf-8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function verifyPasswordHash(password: string, stored: StoredAdminAuth): boolean {
  const { hash } = hashPassword(password, stored.passwordSalt);
  return verifySecretString(hash, stored.passwordHash);
}

function getEnvAdmin() {
  const envPass = (process.env.ADMIN_PASSWORD || '').trim();
  const envEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  if (!envPass) return null;
  return { email: envEmail || 'admin@rehanmomo.in', password: envPass };
}

function signToken(email: string): string {
  const payload = {
    sub: email,
    role: 'admin',
    iat: Date.now(),
    exp: Date.now() + SESSION_TTL_MS,
    jti: crypto.randomBytes(8).toString('hex'),
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): { sub: string; role: string; exp: number } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  if (!verifySecretString(sig, expectedSig)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as {
      sub: string;
      role: string;
      exp: number;
    };
    if (!parsed || parsed.role !== 'admin' || typeof parsed.exp !== 'number') return null;
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

// Simple in-memory rate limiter for auth & public submissions
const rateHits = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = rateHits.get(key);
  if (!entry || now > entry.resetAt) {
    rateHits.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) return false;
  entry.count += 1;
  return true;
}

function getClientKey(req: Request, bucket: string): string {
  const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket.remoteAddress || 'local';
  return `${bucket}:${ip}`;
}

interface AuthedRequest extends Request {
  adminUser?: { sub: string; role: string };
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = authHeader.slice(7).trim();
  const decoded = verifyToken(token);
  if (!decoded) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  req.adminUser = decoded;
  next();
}

function detectImageExtension(buf: Buffer, declaredMime: string): { ext: string; mime: string } | null {
  if (buf.length < 12) return null;
  // PNG
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { ext: '.png', mime: 'image/png' };
  }
  // JPEG
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: '.jpg', mime: 'image/jpeg' };
  }
  // GIF
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38) {
    return { ext: '.gif', mime: 'image/gif' };
  }
  // WebP
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: '.webp', mime: 'image/webp' };
  }
  // Reject non-image/SVG payloads to avoid stored script execution
  void declaredMime;
  return null;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function sanitizeMenuItemPayload(input: Record<string, unknown>, existing?: MenuItem): MenuItem | null {
  const name = cleanText(input.name, 100);
  const category = cleanText(input.category, 60);
  const description = cleanText(input.description, 400);
  const priceNum = Number(input.price);
  if (!name || !category || !Number.isFinite(priceNum) || priceNum < 0 || priceNum > 100000) {
    return null;
  }
  const spice =
    input.spiceLevel === 'Mild' || input.spiceLevel === 'Medium' || input.spiceLevel === 'Spicy'
      ? input.spiceLevel
      : existing?.spiceLevel || 'Medium';

  return {
    id: existing?.id || `item-${crypto.randomUUID().slice(0, 8)}`,
    name,
    category,
    description,
    price: Math.round(priceNum),
    isVeg: Boolean(input.isVeg),
    isBestseller: Boolean(input.isBestseller),
    isAvailable: input.isAvailable !== false,
    servingInfo: cleanText(input.servingInfo, 100) || existing?.servingInfo || '8 pcs',
    spiceLevel: spice,
    imageUrl: sanitizeSafeUrl(input.imageUrl, true),
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '7mb' }));

  // Basic security headers (no X-Frame-Options so AI Studio preview iframe works seamlessly)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Safe uploaded media serving with strict path confinement
  app.get('/uploads/:filename', (req, res) => {
    const filename = path.basename(req.params.filename || '');
    if (!filename || !/^[a-zA-Z0-9_-]+\.(png|jpg|jpeg|webp|gif)$/.test(filename)) {
      res.status(400).end();
      return;
    }
    const resolved = path.resolve(UPLOADS_DIR, filename);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(403).end();
      return;
    }
    if (!fs.existsSync(resolved)) {
      res.status(404).end();
      return;
    }
    res.sendFile(resolved);
  });

  // Dynamic robots.txt
  app.get('/robots.txt', (_req, res) => {
    const lines = ['User-agent: *', 'Allow: /'];
    const disallows = (db.site.seo.robotsDisallowPaths || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.startsWith('/'));
    for (const p of disallows) {
      lines.push(`Disallow: ${p}`);
    }
    const base = (db.site.seo.canonicalBaseUrl || process.env.APP_URL || '').replace(/\/+$/, '');
    if (db.site.seo.sitemapEnabled && base) {
      lines.push(`Sitemap: ${base}/sitemap.xml`);
    }
    res.type('text/plain').send(lines.join('\n') + '\n');
  });

  // Dynamic sitemap.xml
  app.get('/sitemap.xml', (req, res) => {
    if (!db.site.seo.sitemapEnabled) {
      res.status(404).type('text/plain').send('Sitemap disabled');
      return;
    }
    const protocol = req.protocol || 'https';
    const host = req.get('x-forwarded-host') || req.get('host') || 'localhost:3000';
    const base = (db.site.seo.canonicalBaseUrl || process.env.APP_URL || `${protocol}://${host}`).replace(
      /\/+$/,
      ''
    );
    const routes = ['/', '/menu', '/about', '/gallery', '/contact'];
    const today = new Date().toISOString().split('T')[0];
    const body = routes
      .map(
        (route) =>
          `  <url>\n    <loc>${escapeXml(`${base}${route}`)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${route === '/' || route === '/menu' ? 'daily' : 'weekly'}</changefreq>\n  </url>`
      )
      .join('\n');
    res
      .type('application/xml')
      .send(
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>`
      );
  });

  // ---- PUBLIC API ----
  app.get('/api/site', (_req, res) => {
    res.json(db.site);
  });

  app.post('/api/orders', (req, res) => {
    if (!checkRateLimit(getClientKey(req, 'order'), 20, 10 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many order attempts. Please wait a moment.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const customerName = cleanText(body.customerName, 80);
    const mobileRaw = cleanText(body.mobile, 20);
    const mobileDigits = mobileRaw.replace(/\D/g, '');
    const fulfillmentType = body.fulfillmentType === 'Delivery' ? 'Delivery' : 'Takeaway';
    const address = cleanText(body.address, 260);
    const instructions = cleanText(body.instructions, 260);
    const rawItems = Array.isArray(body.items) ? body.items : [];

    if (customerName.length < 2) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (mobileDigits.length < 10 || mobileDigits.length > 13) {
      res.status(400).json({ error: 'Please enter a valid 10-digit mobile number.' });
      return;
    }
    if (fulfillmentType === 'Delivery' && address.length < 8) {
      res.status(400).json({ error: 'Please provide a complete delivery address in Dhanbad.' });
      return;
    }
    if (rawItems.length === 0 || rawItems.length > 50) {
      res.status(400).json({ error: 'Your cart is empty.' });
      return;
    }

    // Recompute authoritative prices & totals server-side from database catalog
    const items = [];
    for (const entry of rawItems) {
      if (!entry || typeof entry !== 'object') continue;
      const productId = cleanText((entry as Record<string, unknown>).productId, 80);
      const qty = Math.floor(Number((entry as Record<string, unknown>).quantity));
      if (!productId || !Number.isFinite(qty) || qty < 1 || qty > 50) {
        res.status(400).json({ error: 'Invalid item quantity.' });
        return;
      }
      const catalogItem = db.site.menuItems.find((m) => m.id === productId);
      if (!catalogItem || !catalogItem.isAvailable) {
        res.status(400).json({ error: 'One or more selected items are currently unavailable.' });
        return;
      }
      items.push({
        productId: catalogItem.id,
        name: catalogItem.name,
        price: catalogItem.price,
        quantity: qty,
        isVeg: catalogItem.isVeg,
      });
    }

    if (items.length === 0) {
      res.status(400).json({ error: 'Please add at least one valid menu item.' });
      return;
    }

    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const threshold = Math.max(0, Number(db.site.menuPage.freeDeliveryThreshold) || 299);
    const baseFee = Math.max(0, Number(db.site.menuPage.deliveryFee) || 0);
    const deliveryFee = fulfillmentType === 'Delivery' && subtotal < threshold ? baseFee : 0;
    const total = subtotal + deliveryFee;

    const now = new Date().toISOString();
    const orderNumber = `RM-${db.orderSeq}`;
    db.orderSeq += 1;

    const order: Order = {
      id: `ord-${crypto.randomUUID().slice(0, 10)}`,
      orderNumber,
      createdAt: now,
      updatedAt: now,
      status: 'Pending',
      customerName,
      mobile: mobileRaw,
      fulfillmentType,
      address: fulfillmentType === 'Delivery' ? address : '',
      instructions,
      items,
      subtotal,
      deliveryFee,
      total,
    };

    db.orders.unshift(order);
    saveDb();
    res.status(201).json({ order });
  });

  app.post('/api/contact', (req, res) => {
    if (!checkRateLimit(getClientKey(req, 'contact'), 10, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many messages sent. Please try again later.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const name = cleanText(body.name, 80);
    const mobile = cleanText(body.mobile, 20);
    const email = cleanText(body.email, 120);
    const message = cleanText(body.message, 1200);
    if (name.length < 2 || message.length < 5) {
      res.status(400).json({ error: 'Please include your name and a short message.' });
      return;
    }
    const record: ContactMessage = {
      id: `msg-${crypto.randomUUID().slice(0, 8)}`,
      name,
      mobile,
      email,
      message,
      createdAt: new Date().toISOString(),
      read: false,
    };
    db.messages.unshift(record);
    saveDb();
    res.status(201).json({ success: true, id: record.id });
  });

  // ---- AUTH API ----
  app.get('/api/auth/status', (_req, res) => {
    const envAdmin = getEnvAdmin();
    if (envAdmin) {
      res.json({
        configured: true,
        setupRequired: false,
        envManaged: true,
        email: envAdmin.email,
      });
      return;
    }
    if (db.adminAuth) {
      res.json({
        configured: true,
        setupRequired: false,
        envManaged: false,
        email: db.adminAuth.email,
      });
      return;
    }
    res.json({
      configured: false,
      setupRequired: true,
      envManaged: false,
      email: '',
    });
  });

  app.post('/api/auth/setup', (req, res) => {
    if (!checkRateLimit(getClientKey(req, 'auth-setup'), 10, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many setup attempts. Please wait.' });
      return;
    }
    if (getEnvAdmin() || db.adminAuth) {
      res.status(403).json({ error: 'Admin account is already configured.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const email = cleanText(body.email, 120).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid admin email address.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }
    const { salt, hash } = hashPassword(password);
    db.adminAuth = {
      email,
      passwordHash: hash,
      passwordSalt: salt,
      claimedAt: new Date().toISOString(),
    };
    saveDb();
    const token = signToken(email);
    res.status(201).json({ token, email, envManaged: false });
  });

  app.post('/api/auth/login', (req, res) => {
    if (!checkRateLimit(getClientKey(req, 'auth-login'), 15, 10 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many login attempts. Please wait a few minutes.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const email = cleanText(body.email, 120).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';

    const envAdmin = getEnvAdmin();
    if (envAdmin) {
      const emailOk = verifySecretString(email, envAdmin.email);
      const passOk = verifySecretString(password, envAdmin.password);
      if (!emailOk || !passOk) {
        res.status(401).json({ error: 'Invalid admin email or password.' });
        return;
      }
      res.json({ token: signToken(envAdmin.email), email: envAdmin.email, envManaged: true });
      return;
    }

    if (!db.adminAuth) {
      res.status(409).json({ error: 'Admin account not set up yet. Complete first-run setup.' });
      return;
    }
    const emailOk = verifySecretString(email, db.adminAuth.email);
    const passOk = verifyPasswordHash(password, db.adminAuth);
    if (!emailOk || !passOk) {
      res.status(401).json({ error: 'Invalid admin email or password.' });
      return;
    }
    res.json({
      token: signToken(db.adminAuth.email),
      email: db.adminAuth.email,
      envManaged: false,
    });
  });

  app.get('/api/auth/me', requireAdmin, (req: AuthedRequest, res) => {
    res.json({
      email: req.adminUser?.sub || '',
      role: req.adminUser?.role || 'admin',
      envManaged: Boolean(getEnvAdmin()),
    });
  });

  app.post('/api/auth/logout', (_req, res) => {
    res.json({ success: true });
  });

  app.post('/api/admin/change-password', requireAdmin, (req, res) => {
    if (getEnvAdmin()) {
      res.status(400).json({ error: 'Password is managed by environment secret ADMIN_PASSWORD.' });
      return;
    }
    if (!db.adminAuth) {
      res.status(400).json({ error: 'No stored admin account found.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';
    if (!verifyPasswordHash(currentPassword, db.adminAuth)) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }
    if (newPassword.length < 8 || newPassword.length > 128) {
      res.status(400).json({ error: 'New password must be at least 8 characters long.' });
      return;
    }
    const { salt, hash } = hashPassword(newPassword);
    db.adminAuth.passwordHash = hash;
    db.adminAuth.passwordSalt = salt;
    saveDb();
    res.json({ success: true });
  });

  // ---- PROTECTED ADMIN API ----
  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    const todayKey = new Date().toISOString().slice(0, 10);
    const activeOrders = db.orders.filter((o) => o.status !== 'Cancelled');
    const todayOrders = db.orders.filter((o) => o.createdAt.slice(0, 10) === todayKey).length;
    const totalRevenue = activeOrders.reduce((sum, o) => sum + o.total, 0);
    const pendingOrders = db.orders.filter(
      (o) => o.status === 'Pending' || o.status === 'Confirmed' || o.status === 'Preparing'
    ).length;

    const productStats = new Map<string, { productId: string; name: string; quantitySold: number; revenue: number }>();
    for (const order of activeOrders) {
      for (const item of order.items) {
        const existing = productStats.get(item.productId) || {
          productId: item.productId,
          name: item.name,
          quantitySold: 0,
          revenue: 0,
        };
        existing.quantitySold += item.quantity;
        existing.revenue += item.price * item.quantity;
        productStats.set(item.productId, existing);
      }
    }

    const overview: AdminOverview = {
      totalOrders: db.orders.length,
      todayOrders,
      totalRevenue,
      totalProducts: db.site.menuItems.length,
      unreadMessages: db.messages.filter((m) => !m.read).length,
      pendingOrders,
      recentOrders: db.orders.slice(0, 6),
      popularProducts: Array.from(productStats.values())
        .sort((a, b) => b.quantitySold - a.quantitySold)
        .slice(0, 5),
    };
    res.json(overview);
  });

  // CMS Section Updates
  app.put('/api/admin/site/:section', requireAdmin, (req, res) => {
    const section = req.params.section;
    const body = req.body as Record<string, unknown>;

    switch (section) {
      case 'appearance': {
        const cur = db.site.appearance;
        db.site.appearance = {
          brandName: cleanText(body.brandName, 40) || cur.brandName,
          tagline: cleanText(body.tagline, 120),
          logoUrl: sanitizeSafeUrl(body.logoUrl, true),
          primaryColor: sanitizeHexColor(body.primaryColor, cur.primaryColor),
          primaryHoverColor: sanitizeHexColor(body.primaryHoverColor, cur.primaryHoverColor),
          bgColor: sanitizeHexColor(body.bgColor, cur.bgColor),
          surfaceColor: sanitizeHexColor(body.surfaceColor, cur.surfaceColor),
          textColor: sanitizeHexColor(body.textColor, cur.textColor),
          displayFont: cleanText(body.displayFont, 50) || cur.displayFont,
          bodyFont: cleanText(body.bodyFont, 50) || cur.bodyFont,
          announcementVisible: Boolean(body.announcementVisible),
          announcementText: cleanText(body.announcementText, 180),
          announcementLink: sanitizeSafeUrl(body.announcementLink, true) || '/menu',
          heroSectionVisible: body.heroSectionVisible !== false,
          bestsellersVisible: body.bestsellersVisible !== false,
          whyChooseVisible: body.whyChooseVisible !== false,
          specialitiesVisible: body.specialitiesVisible !== false,
          testimonialsVisible: body.testimonialsVisible !== false,
          galleryVisible: body.galleryVisible !== false,
          locationVisible: body.locationVisible !== false,
          floatingWhatsappVisible: body.floatingWhatsappVisible !== false,
        };
        break;
      }
      case 'navigation': {
        const rawLinks = Array.isArray(body.links) ? body.links : [];
        db.site.navigation = rawLinks
          .slice(0, 8)
          .map((l, idx) => {
            const obj = (l || {}) as Record<string, unknown>;
            return {
              id: cleanText(obj.id, 40) || `nav-${idx}`,
              label: cleanText(obj.label, 30) || 'Link',
              path: sanitizeSafeUrl(obj.path, true) || '/',
              visible: obj.visible !== false,
            };
          });
        break;
      }
      case 'home': {
        const cur = db.site.home;
        db.site.home = {
          heroHeadline: cleanText(body.heroHeadline, 120) || cur.heroHeadline,
          heroSubtitle: cleanText(body.heroSubtitle, 360),
          heroImage: sanitizeSafeUrl(body.heroImage, true) || cur.heroImage,
          heroPrimaryCta: cleanText(body.heroPrimaryCta, 32) || 'Explore Menu',
          heroSecondaryCta: cleanText(body.heroSecondaryCta, 32) || 'Order on WhatsApp',
          bestsellersTitle: cleanText(body.bestsellersTitle, 80) || cur.bestsellersTitle,
          bestsellersSubtitle: cleanText(body.bestsellersSubtitle, 240),
          whyChooseTitle: cleanText(body.whyChooseTitle, 80) || cur.whyChooseTitle,
          whyChooseSubtitle: cleanText(body.whyChooseSubtitle, 240),
          whyChooseItems: Array.isArray(body.whyChooseItems)
            ? body.whyChooseItems.slice(0, 8).map((item, idx) => {
                const o = (item || {}) as Record<string, unknown>;
                return {
                  id: cleanText(o.id, 40) || `why-${idx}`,
                  title: cleanText(o.title, 80),
                  description: cleanText(o.description, 260),
                };
              })
            : cur.whyChooseItems,
          specialitiesTitle: cleanText(body.specialitiesTitle, 80) || cur.specialitiesTitle,
          specialitiesSubtitle: cleanText(body.specialitiesSubtitle, 240),
          specialities: Array.isArray(body.specialities)
            ? body.specialities.slice(0, 6).map((item, idx) => {
                const o = (item || {}) as Record<string, unknown>;
                return {
                  id: cleanText(o.id, 40) || `spec-${idx}`,
                  title: cleanText(o.title, 80),
                  description: cleanText(o.description, 260),
                  imageUrl: sanitizeSafeUrl(o.imageUrl, true),
                };
              })
            : cur.specialities,
          testimonialsTitle: cleanText(body.testimonialsTitle, 80) || cur.testimonialsTitle,
          testimonialsSubtitle: cleanText(body.testimonialsSubtitle, 240),
          testimonials: Array.isArray(body.testimonials)
            ? body.testimonials.slice(0, 12).map((item, idx) => {
                const o = (item || {}) as Record<string, unknown>;
                return {
                  id: cleanText(o.id, 40) || `test-${idx}`,
                  name: cleanText(o.name, 60),
                  role: cleanText(o.role, 80),
                  quote: cleanText(o.quote, 360),
                  rating: Math.min(5, Math.max(1, Math.round(Number(o.rating) || 5))),
                };
              })
            : cur.testimonials,
          galleryTitle: cleanText(body.galleryTitle, 80) || cur.galleryTitle,
          gallerySubtitle: cleanText(body.gallerySubtitle, 240),
          locationTitle: cleanText(body.locationTitle, 80) || cur.locationTitle,
          locationSubtitle: cleanText(body.locationSubtitle, 240),
        };
        break;
      }
      case 'menuPage': {
        const cur = db.site.menuPage;
        const cats = Array.isArray(body.categories)
          ? Array.from(
              new Set(
                body.categories
                  .map((c) => cleanText(c, 40))
                  .filter(Boolean)
              )
            ).slice(0, 20)
          : cur.categories;
        db.site.menuPage = {
          title: cleanText(body.title, 80) || cur.title,
          subtitle: cleanText(body.subtitle, 280),
          bannerText: cleanText(body.bannerText, 200),
          categories: cats.length > 0 ? cats : cur.categories,
          deliveryFee: Math.max(0, Math.min(1000, Math.round(Number(body.deliveryFee) || 0))),
          freeDeliveryThreshold: Math.max(
            0,
            Math.min(10000, Math.round(Number(body.freeDeliveryThreshold) || 0))
          ),
        };
        break;
      }
      case 'about': {
        const cur = db.site.about;
        db.site.about = {
          title: cleanText(body.title, 100) || cur.title,
          subtitle: cleanText(body.subtitle, 320),
          heroImage: sanitizeSafeUrl(body.heroImage, true) || cur.heroImage,
          storyTitle: cleanText(body.storyTitle, 80),
          storyBody: cleanText(body.storyBody, 1200),
          passionTitle: cleanText(body.passionTitle, 80),
          passionBody: cleanText(body.passionBody, 1200),
          ingredientsTitle: cleanText(body.ingredientsTitle, 80),
          ingredientsBody: cleanText(body.ingredientsBody, 1200),
          hygieneTitle: cleanText(body.hygieneTitle, 80),
          hygieneBody: cleanText(body.hygieneBody, 1200),
          commitmentTitle: cleanText(body.commitmentTitle, 80),
          commitmentBody: cleanText(body.commitmentBody, 1200),
          values: Array.isArray(body.values)
            ? body.values.slice(0, 6).map((v, idx) => {
                const o = (v || {}) as Record<string, unknown>;
                return {
                  id: cleanText(o.id, 40) || `val-${idx}`,
                  title: cleanText(o.title, 80),
                  description: cleanText(o.description, 260),
                };
              })
            : cur.values,
        };
        break;
      }
      case 'contact': {
        const cur = db.site.contact;
        db.site.contact = {
          businessName: cleanText(body.businessName, 80) || cur.businessName,
          address: cleanText(body.address, 200),
          cityLine: cleanText(body.cityLine, 120),
          mapEmbedUrl: sanitizeSafeUrl(body.mapEmbedUrl, false) || cur.mapEmbedUrl,
          mapDirectionsUrl: sanitizeSafeUrl(body.mapDirectionsUrl, false) || cur.mapDirectionsUrl,
          phone: cleanText(body.phone, 30),
          whatsappNumber: cleanText(body.whatsappNumber, 25).replace(/[^\d+]/g, ''),
          email: cleanText(body.email, 120),
          openingHours: Array.isArray(body.openingHours)
            ? body.openingHours.slice(0, 8).map((r, idx) => {
                const o = (r || {}) as Record<string, unknown>;
                return {
                  id: cleanText(o.id, 40) || `hr-${idx}`,
                  days: cleanText(o.days, 60),
                  hours: cleanText(o.hours, 60),
                };
              })
            : cur.openingHours,
          instagramUrl: sanitizeSafeUrl(body.instagramUrl, false),
          facebookUrl: sanitizeSafeUrl(body.facebookUrl, false),
          youtubeUrl: sanitizeSafeUrl(body.youtubeUrl, false),
          formTitle: cleanText(body.formTitle, 80) || cur.formTitle,
          formSubtitle: cleanText(body.formSubtitle, 260),
        };
        break;
      }
      case 'footer': {
        const cur = db.site.footer;
        db.site.footer = {
          description: cleanText(body.description, 320),
          copyrightText: cleanText(body.copyrightText, 160),
          quickLinks: Array.isArray(body.quickLinks)
            ? body.quickLinks.slice(0, 10).map((l, idx) => {
                const o = (l || {}) as Record<string, unknown>;
                return {
                  id: cleanText(o.id, 40) || `fl-${idx}`,
                  label: cleanText(o.label, 40),
                  path: sanitizeSafeUrl(o.path, true) || '/',
                };
              })
            : cur.quickLinks,
          adminLinkLabel: cleanText(body.adminLinkLabel, 30) || 'Admin Login',
          showHours: body.showHours !== false,
          showSocials: body.showSocials !== false,
        };
        break;
      }
      case 'seo': {
        const cur = db.site.seo;
        db.site.seo = {
          metaTitle: cleanText(body.metaTitle, 90) || cur.metaTitle,
          metaDescription: cleanText(body.metaDescription, 220),
          ogImage: sanitizeSafeUrl(body.ogImage, true),
          canonicalBaseUrl: sanitizeSafeUrl(body.canonicalBaseUrl, false),
          robotsDisallowPaths: cleanText(body.robotsDisallowPaths, 400),
          sitemapEnabled: body.sitemapEnabled !== false,
          pageOverrides: Array.isArray(body.pageOverrides)
            ? body.pageOverrides.slice(0, 10).map((p) => {
                const o = (p || {}) as Record<string, unknown>;
                return {
                  path: sanitizeSafeUrl(o.path, true) || '/',
                  title: cleanText(o.title, 90),
                  description: cleanText(o.description, 220),
                };
              })
            : cur.pageOverrides,
        };
        break;
      }
      default:
        res.status(400).json({ error: 'Unknown site section.' });
        return;
    }

    saveDb();
    res.json({ site: db.site });
  });

  // Menu CRUD
  app.post('/api/admin/menu', requireAdmin, (req, res) => {
    const item = sanitizeMenuItemPayload(req.body as Record<string, unknown>);
    if (!item) {
      res.status(400).json({ error: 'Please provide a valid item name, category, and INR price.' });
      return;
    }
    if (!db.site.menuPage.categories.includes(item.category)) {
      db.site.menuPage.categories.push(item.category);
    }
    db.site.menuItems.unshift(item);
    saveDb();
    res.status(201).json({ item, menuItems: db.site.menuItems, categories: db.site.menuPage.categories });
  });

  app.put('/api/admin/menu/:id', requireAdmin, (req, res) => {
    const idx = db.site.menuItems.findIndex((m) => m.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Menu item not found.' });
      return;
    }
    const updated = sanitizeMenuItemPayload(req.body as Record<string, unknown>, db.site.menuItems[idx]);
    if (!updated) {
      res.status(400).json({ error: 'Please provide a valid item name, category, and INR price.' });
      return;
    }
    if (!db.site.menuPage.categories.includes(updated.category)) {
      db.site.menuPage.categories.push(updated.category);
    }
    db.site.menuItems[idx] = updated;
    saveDb();
    res.json({ item: updated, menuItems: db.site.menuItems, categories: db.site.menuPage.categories });
  });

  app.delete('/api/admin/menu/:id', requireAdmin, (req, res) => {
    const before = db.site.menuItems.length;
    db.site.menuItems = db.site.menuItems.filter((m) => m.id !== req.params.id);
    if (db.site.menuItems.length === before) {
      res.status(404).json({ error: 'Menu item not found.' });
      return;
    }
    saveDb();
    res.json({ menuItems: db.site.menuItems });
  });

  // Gallery CRUD
  app.post('/api/admin/gallery', requireAdmin, (req, res) => {
    const body = req.body as Record<string, unknown>;
    const title = cleanText(body.title, 80);
    const category = cleanText(body.category, 50) || 'Steamed Momos';
    const caption = cleanText(body.caption, 240);
    const imageUrl = sanitizeSafeUrl(body.imageUrl, true);
    if (!title || !imageUrl) {
      res.status(400).json({ error: 'Title and a valid image are required.' });
      return;
    }
    const item: GalleryItem = {
      id: `gal-${crypto.randomUUID().slice(0, 8)}`,
      title,
      category,
      caption,
      imageUrl,
      featured: Boolean(body.featured),
    };
    db.site.gallery.unshift(item);
    saveDb();
    res.status(201).json({ item, gallery: db.site.gallery });
  });

  app.put('/api/admin/gallery/:id', requireAdmin, (req, res) => {
    const idx = db.site.gallery.findIndex((g) => g.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Gallery item not found.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const imageUrl = sanitizeSafeUrl(body.imageUrl, true) || db.site.gallery[idx].imageUrl;
    const updated: GalleryItem = {
      id: db.site.gallery[idx].id,
      title: cleanText(body.title, 80) || db.site.gallery[idx].title,
      category: cleanText(body.category, 50) || db.site.gallery[idx].category,
      caption: cleanText(body.caption, 240),
      imageUrl,
      featured: Boolean(body.featured),
    };
    db.site.gallery[idx] = updated;
    saveDb();
    res.json({ item: updated, gallery: db.site.gallery });
  });

  app.delete('/api/admin/gallery/:id', requireAdmin, (req, res) => {
    db.site.gallery = db.site.gallery.filter((g) => g.id !== req.params.id);
    saveDb();
    res.json({ gallery: db.site.gallery });
  });

  // Orders Management
  app.get('/api/admin/orders', requireAdmin, (_req, res) => {
    res.json({ orders: db.orders });
  });

  app.patch('/api/admin/orders/:id/status', requireAdmin, (req, res) => {
    const idx = db.orders.findIndex((o) => o.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    const nextStatus = (req.body as Record<string, unknown>).status as OrderStatus;
    if (!VALID_STATUSES.includes(nextStatus)) {
      res.status(400).json({ error: 'Invalid order status.' });
      return;
    }
    db.orders[idx].status = nextStatus;
    db.orders[idx].updatedAt = new Date().toISOString();
    saveDb();
    res.json({ order: db.orders[idx] });
  });

  app.delete('/api/admin/orders/:id', requireAdmin, (req, res) => {
    db.orders = db.orders.filter((o) => o.id !== req.params.id);
    saveDb();
    res.json({ orders: db.orders });
  });

  // Contact Messages Management
  app.get('/api/admin/messages', requireAdmin, (_req, res) => {
    res.json({ messages: db.messages });
  });

  app.patch('/api/admin/messages/:id/read', requireAdmin, (req, res) => {
    const msg = db.messages.find((m) => m.id === req.params.id);
    if (!msg) {
      res.status(404).json({ error: 'Message not found.' });
      return;
    }
    msg.read = Boolean((req.body as Record<string, unknown>).read);
    saveDb();
    res.json({ message: msg });
  });

  app.delete('/api/admin/messages/:id', requireAdmin, (req, res) => {
    db.messages = db.messages.filter((m) => m.id !== req.params.id);
    saveDb();
    res.json({ messages: db.messages });
  });

  // Media Library
  app.get('/api/admin/media', requireAdmin, (_req, res) => {
    res.json({ media: db.site.media });
  });

  app.post('/api/admin/media/upload', requireAdmin, (req, res) => {
    const body = req.body as Record<string, unknown>;
    const name = cleanText(body.name, 80) || 'Uploaded Image';
    const dataUrl = typeof body.dataUrl === 'string' ? body.dataUrl : '';
    const match = /^data:(image\/(?:png|jpeg|jpg|webp|gif));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Please upload a valid PNG, JPEG, WebP, or GIF image.' });
      return;
    }
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length === 0 || buffer.length > 4 * 1024 * 1024) {
      res.status(400).json({ error: 'Image must be smaller than 4 MB.' });
      return;
    }
    const detected = detectImageExtension(buffer, match[1]);
    if (!detected) {
      res.status(400).json({ error: 'File content did not match a supported image format.' });
      return;
    }
    ensureDir(UPLOADS_DIR);
    const filename = `rm_${Date.now()}_${crypto.randomBytes(6).toString('hex')}${detected.ext}`;
    const dest = path.resolve(UPLOADS_DIR, filename);
    if (!dest.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(403).json({ error: 'Invalid destination path.' });
      return;
    }
    fs.writeFileSync(dest, buffer);

    const mediaItem: MediaItem = {
      id: `media-${crypto.randomUUID().slice(0, 8)}`,
      name,
      url: `/uploads/${filename}`,
      mimeType: detected.mime,
      sizeBytes: buffer.length,
      uploadedAt: new Date().toISOString(),
      source: 'upload',
    };
    db.site.media.unshift(mediaItem);
    saveDb();
    res.status(201).json({ item: mediaItem, media: db.site.media });
  });

  app.post('/api/admin/media/url', requireAdmin, (req, res) => {
    const body = req.body as Record<string, unknown>;
    const name = cleanText(body.name, 80) || 'Image Link';
    const url = sanitizeSafeUrl(body.url, false);
    if (!url) {
      res.status(400).json({ error: 'Please enter a valid http:// or https:// image URL.' });
      return;
    }
    const mediaItem: MediaItem = {
      id: `media-${crypto.randomUUID().slice(0, 8)}`,
      name,
      url,
      mimeType: 'image/external',
      sizeBytes: 0,
      uploadedAt: new Date().toISOString(),
      source: 'external',
    };
    db.site.media.unshift(mediaItem);
    saveDb();
    res.status(201).json({ item: mediaItem, media: db.site.media });
  });

  app.delete('/api/admin/media/:id', requireAdmin, (req, res) => {
    const idx = db.site.media.findIndex((m) => m.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Media item not found.' });
      return;
    }
    const target = db.site.media[idx];
    if (target.source === 'upload' && target.url.startsWith('/uploads/')) {
      const filename = path.basename(target.url);
      const resolved = path.resolve(UPLOADS_DIR, filename);
      if (resolved.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(resolved)) {
        try {
          fs.unlinkSync(resolved);
        } catch {
          // Ignore file removal error if already gone
        }
      }
    }
    db.site.media.splice(idx, 1);
    saveDb();
    res.json({ media: db.site.media });
  });

  // Frontend Vite middleware (dev) or static build (prod)
  if (process.env.NODE_ENV === 'production' && fs.existsSync(DIST_DIR)) {
    app.use(express.static(DIST_DIR));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API route not found.' });
        return;
      }
      res.sendFile(path.resolve(DIST_DIR, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`REHAN MOMO server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start REHAN MOMO server:', err);
  process.exit(1);
});
