import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import {
  MEASUREMENT_LIMITS,
  isValidEmail,
  isValidUnit,
  validateMeasurementValue,
} from './src/lib/sizing.ts';
import type {
  MeasurementLimits,
  MeasurementUnit,
  OrderItem,
  OrderRecord,
  OrderStatus,
  Product,
  PublicTrackedOrder,
  RefundStatus,
  SizeProfile,
} from './src/lib/sizing.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR =
  path.basename(__dirname) === 'dist' ? path.resolve(__dirname, '..') : __dirname;
const DEFAULT_DATA_DIR = path.resolve(ROOT_DIR, 'data');
const DATA_DIR = process.env.DATA_DIR?.trim()
  ? path.resolve(process.env.DATA_DIR.trim())
  : DEFAULT_DATA_DIR;
const DIST_DIR = path.resolve(ROOT_DIR, 'dist');

function resolveDataFile(fileName: string): string {
  const safeName = path.basename(fileName);
  const resolved = path.resolve(DATA_DIR, safeName);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid data file path');
  }
  return resolved;
}

const PRODUCTS_FILE = resolveDataFile('products.json');
const SIZE_PROFILES_FILE = resolveDataFile('size-profiles.json');
const ORDERS_FILE = resolveDataFile('orders.json');
const ANALYTICS_FILE = resolveDataFile('analytics.json');
const ADMIN_AUTH_FILE = resolveDataFile('admin-auth.json');

const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET && process.env.ADMIN_SESSION_SECRET.trim().length >= 16
    ? process.env.ADMIN_SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

interface AdminCredentialRecord {
  salt: string;
  hash: string;
  createdAt: string;
}

const VALID_ORDER_STATUSES = new Set<OrderStatus>([
  'enquiry_received',
  'fit_confirmed',
  'in_production',
  'completed',
  'cancelled',
]);

const VALID_REFUND_STATUSES = new Set<RefundStatus>([
  'none',
  'requested',
  'approved',
  'declined',
  'refunded',
]);

function toPublicTrackedOrder(order: OrderRecord): PublicTrackedOrder {
  return {
    id: order.id,
    customerName: order.customer.name,
    items: order.items,
    subtotal: order.subtotal,
    currency: order.currency,
    notes: order.notes,
    status: order.status,
    refundRequest: order.refundRequest,
    createdAt: order.createdAt,
  };
}

function getConfiguredLimits(): Record<MeasurementUnit, MeasurementLimits> {
  const maxWcm = Number(process.env.MEASUREMENT_MAX_WIDTH_CM);
  const maxLcm = Number(process.env.MEASUREMENT_MAX_LENGTH_CM);
  return {
    cm: {
      widthMin: MEASUREMENT_LIMITS.cm.widthMin,
      widthMax: Number.isFinite(maxWcm) && maxWcm > 25 ? maxWcm : MEASUREMENT_LIMITS.cm.widthMax,
      lengthMin: MEASUREMENT_LIMITS.cm.lengthMin,
      lengthMax: Number.isFinite(maxLcm) && maxLcm > 35 ? maxLcm : MEASUREMENT_LIMITS.cm.lengthMax,
    },
    in: {
      widthMin: MEASUREMENT_LIMITS.in.widthMin,
      widthMax:
        Number.isFinite(maxWcm) && maxWcm > 25
          ? Math.round((maxWcm / 2.54) * 10) / 10
          : MEASUREMENT_LIMITS.in.widthMax,
      lengthMin: MEASUREMENT_LIMITS.in.lengthMin,
      lengthMax:
        Number.isFinite(maxLcm) && maxLcm > 35
          ? Math.round((maxLcm / 2.54) * 10) / 10
          : MEASUREMENT_LIMITS.in.lengthMax,
    },
  };
}

async function ensureDataFiles(): Promise<void> {
  await fs.promises.mkdir(DATA_DIR, { recursive: true });
  const defaultProducts = path.resolve(DEFAULT_DATA_DIR, 'products.json');
  try {
    await fs.promises.access(PRODUCTS_FILE, fs.constants.F_OK);
  } catch {
    if (DATA_DIR !== DEFAULT_DATA_DIR && fs.existsSync(defaultProducts)) {
      await fs.promises.copyFile(defaultProducts, PRODUCTS_FILE);
    } else {
      await fs.promises.writeFile(PRODUCTS_FILE, '[]\n', 'utf8');
    }
  }
  for (const filePath of [SIZE_PROFILES_FILE, ORDERS_FILE, ANALYTICS_FILE]) {
    try {
      await fs.promises.access(filePath, fs.constants.F_OK);
    } catch {
      await fs.promises.writeFile(filePath, '[]\n', 'utf8');
    }
  }
}

let writeQueue: Promise<void> = Promise.resolve();

function enqueueWrite(task: () => Promise<void>): Promise<void> {
  const next = writeQueue.then(task, task);
  writeQueue = next.catch(() => {});
  return next;
}

async function readJsonArray<T>(filePath: string): Promise<T[]> {
  try {
    const raw = await fs.promises.readFile(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

async function writeJsonAtomic<T>(filePath: string, data: T[]): Promise<void> {
  const tmpFile = `${filePath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  await fs.promises.writeFile(tmpFile, JSON.stringify(data, null, 2) + '\n', 'utf8');
  await fs.promises.rename(tmpFile, filePath);
}

async function getActiveProducts(): Promise<Product[]> {
  const all = await readJsonArray<Product>(PRODUCTS_FILE);
  return all.filter((p) => p && p.active !== false);
}

function generateOrderReference(): string {
  const now = new Date();
  const yy = String(now.getUTCFullYear()).slice(-2);
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(now.getUTCDate()).padStart(2, '0');
  const token = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `RN-${yy}${mm}${dd}-${token}`;
}

function generateProfileId(): string {
  return `prof_${crypto.randomBytes(6).toString('hex')}`;
}

function getEnvAdminPasscode(): string {
  const raw = process.env.ADMIN_PASSCODE;
  return typeof raw === 'string' ? raw.trim() : '';
}

function hashPasscode(passcode: string): { salt: string; hash: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifyPasscodeHash(passcode: string, salt: string, storedHash: string): boolean {
  const derived = crypto.scryptSync(passcode, salt, 64);
  const expected = Buffer.from(storedHash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function verifyPlaintextPasscode(submitted: string, expected: string): boolean {
  const a = crypto.createHash('sha256').update(submitted).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

async function readAdminCredential(): Promise<AdminCredentialRecord | null> {
  try {
    const raw = await fs.promises.readFile(ADMIN_AUTH_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<AdminCredentialRecord>;
    if (
      parsed &&
      typeof parsed.salt === 'string' &&
      typeof parsed.hash === 'string' &&
      parsed.salt.length > 0 &&
      parsed.hash.length > 0
    ) {
      return parsed as AdminCredentialRecord;
    }
    return null;
  } catch {
    return null;
  }
}

function signAdminToken(): { token: string; expiresAt: string } {
  const exp = Date.now() + 8 * 60 * 60 * 1000;
  const payload = Buffer.from(JSON.stringify({ role: 'admin', exp })).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return {
    token: `${payload}.${sig}`,
    expiresAt: new Date(exp).toISOString(),
  };
}

function verifyAdminToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest();
  let providedSig: Buffer;
  try {
    providedSig = Buffer.from(sig, 'base64url');
  } catch {
    return false;
  }
  if (providedSig.length !== expectedSig.length) return false;
  if (!crypto.timingSafeEqual(providedSig, expectedSig)) return false;

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return decoded.role === 'admin' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

function requireAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Atelier staff authentication required.' });
  }
  const token = auth.slice('Bearer '.length).trim();
  if (!verifyAdminToken(token)) {
    return res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
  }
  return next();
}

const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function rateLimit(maxRequests: number, windowMs: number) {
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const key = req.ip || 'unknown';
    const now = Date.now();
    const bucket = rateBuckets.get(key);
    if (!bucket || now > bucket.resetAt) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    if (bucket.count >= maxRequests) {
      return res.status(429).json({
        error: 'Too many requests. Please wait a moment before trying again.',
      });
    }
    bucket.count += 1;
    return next();
  };
}

function corsAllowlist(req: express.Request, res: express.Response, next: express.NextFunction) {
  const origin = req.headers.origin;
  if (origin) {
    const allowedOrigins = new Set<string>([
      'http://localhost:3000',
      'http://127.0.0.1:3000',
    ]);
    if (process.env.APP_URL) {
      try {
        allowedOrigins.add(new URL(process.env.APP_URL).origin);
      } catch {
        // ignore invalid APP_URL
      }
    }
    if (process.env.ALLOWED_ORIGINS) {
      for (const rawOrigin of process.env.ALLOWED_ORIGINS.split(',')) {
        const trimmed = rawOrigin.trim();
        if (!trimmed) continue;
        try {
          allowedOrigins.add(new URL(trimmed).origin);
        } catch {
          // ignore invalid entry
        }
      }
    }
    const rawHostHeader = req.headers['x-forwarded-host'] || req.headers.host;
    const primaryHost =
      typeof rawHostHeader === 'string'
        ? rawHostHeader.split(',')[0].trim().toLowerCase()
        : Array.isArray(rawHostHeader)
          ? (rawHostHeader[0] || '').split(',')[0].trim().toLowerCase()
          : '';
    let sameHostOrigin = false;
    if (primaryHost) {
      try {
        const parsedOrigin = new URL(origin);
        const primaryHostname = primaryHost.split(':')[0];
        sameHostOrigin =
          parsedOrigin.host.toLowerCase() === primaryHost ||
          parsedOrigin.hostname.toLowerCase() === primaryHostname;
      } catch {
        sameHostOrigin = false;
      }
    }
    if (allowedOrigins.has(origin) || sameHostOrigin) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    } else if (req.path.startsWith('/api/')) {
      return res.status(403).json({ error: 'Origin not permitted.' });
    }
  }
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  return next();
}

const ALLOWED_ANALYTICS_EVENTS = new Set([
  'product_view',
  'quick_view_open',
  'size_form_start',
  'validation_error',
  'add_to_bag',
  'enquiry_start',
  'enquiry_complete',
]);

async function startServer(): Promise<void> {
  await ensureDataFiles();

  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    next();
  });

  app.use(corsAllowlist);
  app.use(express.json({ limit: '64kb' }));

  // Explicitly block direct access to local JSON persistence directory
  app.use('/data', (_req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'rosenoire-api',
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/products', async (_req, res) => {
    try {
      const products = await getActiveProducts();
      res.json({
        products,
        measurementLimits: getConfiguredLimits(),
      });
    } catch (error) {
      console.error('Failed to load products:', error);
      res.status(500).json({ error: 'Unable to load product catalogue.' });
    }
  });

  app.get('/api/products/:id', async (req, res) => {
    try {
      const productId = String(req.params.id || '').trim();
      const products = await getActiveProducts();
      const product = products.find((item) => item.id === productId);
      if (!product) {
        return res.status(404).json({ error: 'Product not found.' });
      }
      return res.json({
        product,
        measurementLimits: getConfiguredLimits(),
      });
    } catch (error) {
      console.error('Failed to load product detail:', error);
      return res.status(500).json({ error: 'Unable to load product details.' });
    }
  });

  app.post('/api/size-profiles', rateLimit(30, 60_000), async (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      return res.status(400).json({ error: 'Request body must be a JSON object.' });
    }

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const unit = body.unit;
    const measurements = body.measurements as Record<string, unknown> | undefined;

    if (!name || name.length > 120) {
      return res.status(400).json({ error: 'Please provide a customer name (1–120 characters).' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    if (!isValidUnit(unit)) {
      return res.status(400).json({ error: 'Measurement unit must be "cm" or "in".' });
    }
    if (!measurements || typeof measurements !== 'object') {
      return res.status(400).json({ error: 'Measurements object with width and length is required.' });
    }

    const limits = getConfiguredLimits();
    const widthCheck = validateMeasurementValue(measurements.width, unit, 'width', limits);
    if (!widthCheck.valid || widthCheck.numericValue === undefined) {
      return res.status(400).json({ error: widthCheck.error || 'Invalid garment width.' });
    }

    const lengthCheck = validateMeasurementValue(measurements.length, unit, 'length', limits);
    if (!lengthCheck.valid || lengthCheck.numericValue === undefined) {
      return res.status(400).json({ error: lengthCheck.error || 'Invalid garment length.' });
    }

    const profile: SizeProfile = {
      id: generateProfileId(),
      name,
      email,
      unit,
      measurements: {
        width: widthCheck.numericValue,
        length: lengthCheck.numericValue,
      },
      createdAt: new Date().toISOString(),
    };

    try {
      await enqueueWrite(async () => {
        const profiles = await readJsonArray<SizeProfile>(SIZE_PROFILES_FILE);
        profiles.push(profile);
        await writeJsonAtomic(SIZE_PROFILES_FILE, profiles);
      });
      return res.status(201).json({ profile });
    } catch (error) {
      console.error('Failed to persist size profile:', error);
      return res.status(500).json({ error: 'Unable to save size profile.' });
    }
  });

  app.post('/api/orders', rateLimit(20, 60_000), async (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      return res.status(400).json({ error: 'Request body must be a JSON object.' });
    }

    const customer = body.customer as Record<string, unknown> | undefined;
    if (!customer || typeof customer !== 'object') {
      return res.status(400).json({ error: 'Customer details (name and email) are required.' });
    }

    const customerName = typeof customer.name === 'string' ? customer.name.trim() : '';
    const customerEmail =
      typeof customer.email === 'string' ? customer.email.trim().toLowerCase() : '';

    if (!customerName || customerName.length > 120) {
      return res.status(400).json({ error: 'Please enter your full name (1–120 characters).' });
    }
    if (!isValidEmail(customerEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    if (!Array.isArray(body.items) || body.items.length === 0) {
      return res.status(400).json({ error: 'Your enquiry bag must contain at least one garment.' });
    }
    if (body.items.length > 50) {
      return res.status(400).json({ error: 'An enquiry cannot exceed 50 line items.' });
    }

    const notes = typeof body.notes === 'string' ? body.notes.trim().slice(0, 1000) : '';
    const rawSizeProfileId =
      typeof body.sizeProfileId === 'string' && body.sizeProfileId.trim() !== ''
        ? body.sizeProfileId.trim()
        : null;

    if (rawSizeProfileId !== null) {
      const profiles = await readJsonArray<SizeProfile>(SIZE_PROFILES_FILE);
      if (!profiles.some((p) => p.id === rawSizeProfileId)) {
        return res.status(400).json({ error: 'Referenced size profile could not be found.' });
      }
    }

    const products = await getActiveProducts();
    const productMap = new Map(products.map((p) => [p.id, p]));
    const limits = getConfiguredLimits();
    const verifiedItems: OrderItem[] = [];

    for (let index = 0; index < body.items.length; index++) {
      const rawItem = body.items[index] as Record<string, unknown> | undefined;
      if (!rawItem || typeof rawItem !== 'object') {
        return res.status(400).json({ error: `Item #${index + 1} is malformed.` });
      }

      const productId = typeof rawItem.productId === 'string' ? rawItem.productId.trim() : '';
      const product = productMap.get(productId);
      if (!product) {
        return res.status(400).json({
          error: `Item #${index + 1} references an unavailable product.`,
        });
      }

      const quantity =
        rawItem.quantity === undefined ? 1 : Number(rawItem.quantity);
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
        return res.status(400).json({
          error: `Quantity for ${product.name} must be a whole number between 1 and 20.`,
        });
      }

      const unit = rawItem.unit;
      if (!isValidUnit(unit)) {
        return res.status(400).json({
          error: `Unit for ${product.name} must be "cm" or "in".`,
        });
      }

      const measurements = rawItem.measurements as Record<string, unknown> | undefined;
      if (!measurements || typeof measurements !== 'object') {
        return res.status(400).json({
          error: `Garment width and length are required for ${product.name}.`,
        });
      }

      const widthCheck = validateMeasurementValue(measurements.width, unit, 'width', limits);
      if (!widthCheck.valid || widthCheck.numericValue === undefined) {
        return res.status(400).json({
          error: `${product.name}: ${widthCheck.error}`,
        });
      }

      const lengthCheck = validateMeasurementValue(measurements.length, unit, 'length', limits);
      if (!lengthCheck.valid || lengthCheck.numericValue === undefined) {
        return res.status(400).json({
          error: `${product.name}: ${lengthCheck.error}`,
        });
      }

      verifiedItems.push({
        productId: product.id,
        productName: product.name,
        unitPrice: product.price,
        currency: product.currency,
        quantity,
        unit,
        measurements: {
          width: widthCheck.numericValue,
          length: lengthCheck.numericValue,
        },
      });
    }

    const subtotal = verifiedItems.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0,
    );

    const order: OrderRecord = {
      id: generateOrderReference(),
      customer: {
        name: customerName,
        email: customerEmail,
      },
      items: verifiedItems,
      subtotal,
      currency: 'EUR',
      sizeProfileId: rawSizeProfileId,
      notes,
      status: 'enquiry_received',
      createdAt: new Date().toISOString(),
    };

    try {
      await enqueueWrite(async () => {
        const orders = await readJsonArray<OrderRecord>(ORDERS_FILE);
        orders.push(order);
        await writeJsonAtomic(ORDERS_FILE, orders);
      });
      return res.status(201).json({ order });
    } catch (error) {
      console.error('Failed to persist order enquiry:', error);
      return res.status(500).json({ error: 'Unable to submit private order enquiry.' });
    }
  });

  app.post('/api/orders/track', rateLimit(30, 60_000), async (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    const reference =
      typeof body?.reference === 'string' ? body.reference.trim().toUpperCase() : '';
    const email =
      typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';

    if (!reference || reference.length > 40) {
      return res.status(400).json({ error: 'Please enter a valid order reference (e.g. RN-261215-A1B2).' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Please enter the email address used on your enquiry.' });
    }

    try {
      const orders = await readJsonArray<OrderRecord>(ORDERS_FILE);
      const matched = orders.find(
        (order) =>
          order.id.toUpperCase() === reference &&
          order.customer.email.toLowerCase() === email,
      );
      if (!matched) {
        return res.status(404).json({
          error: 'No order enquiry matches this reference and email address.',
        });
      }
      return res.json({ order: toPublicTrackedOrder(matched) });
    } catch (error) {
      console.error('Failed to track order:', error);
      return res.status(500).json({ error: 'Unable to look up order enquiry.' });
    }
  });

  app.post('/api/orders/refund', rateLimit(15, 60_000), async (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    const reference =
      typeof body?.reference === 'string' ? body.reference.trim().toUpperCase() : '';
    const email =
      typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const reason =
      typeof body?.reason === 'string' ? body.reason.trim().slice(0, 500) : '';

    if (!reference || reference.length > 40) {
      return res.status(400).json({ error: 'Please enter a valid order reference.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Please enter the email address used on your enquiry.' });
    }
    if (reason.length < 5) {
      return res.status(400).json({ error: 'Please describe the reason for your refund request (at least 5 characters).' });
    }

    let resultOrder: OrderRecord | null = null;
    let errorStatus = 0;
    let errorMsg = '';

    try {
      await enqueueWrite(async () => {
        const orders = await readJsonArray<OrderRecord>(ORDERS_FILE);
        const idx = orders.findIndex(
          (order) =>
            order.id.toUpperCase() === reference &&
            order.customer.email.toLowerCase() === email,
        );
        if (idx === -1) {
          errorStatus = 404;
          errorMsg = 'No order enquiry matches this reference and email address.';
          return;
        }
        const current = orders[idx];
        if (current.status === 'cancelled') {
          errorStatus = 409;
          errorMsg = 'This order enquiry is already cancelled.';
          return;
        }
        const existingRefundStatus = current.refundRequest?.status;
        if (
          existingRefundStatus === 'requested' ||
          existingRefundStatus === 'approved' ||
          existingRefundStatus === 'refunded'
        ) {
          errorStatus = 409;
          errorMsg = 'A refund request has already been recorded for this order.';
          return;
        }

        const updated: OrderRecord = {
          ...current,
          refundRequest: {
            status: 'requested',
            reason,
            requestedAt: new Date().toISOString(),
          },
        };
        orders[idx] = updated;
        await writeJsonAtomic(ORDERS_FILE, orders);
        resultOrder = updated;
      });
    } catch (error) {
      console.error('Failed to record refund request:', error);
      return res.status(500).json({ error: 'Unable to record refund request.' });
    }

    if (errorStatus > 0) {
      return res.status(errorStatus).json({ error: errorMsg });
    }
    if (!resultOrder) {
      return res.status(404).json({ error: 'Order enquiry not found.' });
    }
    return res.status(200).json({ order: toPublicTrackedOrder(resultOrder) });
  });

  app.post('/api/analytics', rateLimit(120, 60_000), async (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    const event = typeof body?.event === 'string' ? body.event : '';
    if (!ALLOWED_ANALYTICS_EVENTS.has(event)) {
      return res.status(400).json({ error: 'Unsupported analytics event.' });
    }

    const productId =
      typeof body?.productId === 'string' ? body.productId.slice(0, 64) : undefined;
    const unit = isValidUnit(body?.unit) ? body?.unit : undefined;

    const entry = {
      event,
      productId,
      unit,
      timestamp: new Date().toISOString(),
    };

    try {
      await enqueueWrite(async () => {
        const events = await readJsonArray<typeof entry>(ANALYTICS_FILE);
        const bounded = events.length >= 2000 ? events.slice(-1999) : events;
        bounded.push(entry);
        await writeJsonAtomic(ANALYTICS_FILE, bounded);
      });
      return res.status(202).json({ ok: true });
    } catch {
      return res.status(202).json({ ok: false });
    }
  });

  app.get('/api/admin/status', async (_req, res) => {
    const envPasscode = getEnvAdminPasscode();
    if (envPasscode) {
      return res.json({ configured: true, source: 'env' });
    }
    const existing = await readAdminCredential();
    if (existing) {
      return res.json({ configured: true, source: 'claimed' });
    }
    return res.json({ configured: false, source: 'unclaimed' });
  });

  app.post('/api/admin/setup', rateLimit(10, 15 * 60_000), async (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    const passcode = typeof body?.passcode === 'string' ? body.passcode.trim() : '';
    if (passcode.length < 8 || passcode.length > 128) {
      return res.status(400).json({
        error: 'Please choose an atelier passcode between 8 and 128 characters.',
      });
    }

    let claimedAlready = false;
    try {
      await enqueueWrite(async () => {
        if (getEnvAdminPasscode()) {
          claimedAlready = true;
          return;
        }
        const existing = await readAdminCredential();
        if (existing) {
          claimedAlready = true;
          return;
        }
        const { salt, hash } = hashPasscode(passcode);
        const record: AdminCredentialRecord = {
          salt,
          hash,
          createdAt: new Date().toISOString(),
        };
        const tmpFile = `${ADMIN_AUTH_FILE}.${crypto.randomBytes(6).toString('hex')}.tmp`;
        await fs.promises.writeFile(tmpFile, JSON.stringify(record, null, 2) + '\n', 'utf8');
        await fs.promises.rename(tmpFile, ADMIN_AUTH_FILE);
      });
    } catch (error) {
      console.error('Failed to initialize admin passcode:', error);
      return res.status(500).json({ error: 'Unable to save admin passcode.' });
    }

    if (claimedAlready) {
      return res.status(409).json({
        error: 'An admin passcode is already configured. Please sign in instead.',
      });
    }

    const session = signAdminToken();
    return res.status(201).json(session);
  });

  app.post('/api/admin/login', rateLimit(10, 15 * 60_000), async (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    const passcode = typeof body?.passcode === 'string' ? body.passcode.trim() : '';
    if (!passcode) {
      return res.status(400).json({ error: 'Passcode is required.' });
    }

    const envPasscode = getEnvAdminPasscode();
    if (envPasscode) {
      if (!verifyPlaintextPasscode(passcode, envPasscode)) {
        return res.status(401).json({ error: 'Incorrect atelier passcode.' });
      }
      return res.json(signAdminToken());
    }

    const stored = await readAdminCredential();
    if (!stored) {
      return res.status(409).json({
        error: 'Admin passcode has not been claimed yet. Complete first-run setup first.',
      });
    }
    if (!verifyPasscodeHash(passcode, stored.salt, stored.hash)) {
      return res.status(401).json({ error: 'Incorrect atelier passcode.' });
    }
    return res.json(signAdminToken());
  });

  app.get('/api/admin/overview', requireAdmin, async (_req, res) => {
    try {
      const [orders, profiles, products, analytics] = await Promise.all([
        readJsonArray<OrderRecord>(ORDERS_FILE),
        readJsonArray<SizeProfile>(SIZE_PROFILES_FILE),
        readJsonArray<Product>(PRODUCTS_FILE),
        readJsonArray<{ event: string }>(ANALYTICS_FILE),
      ]);

      const sortedOrders = [...orders].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
      const sortedProfiles = [...profiles].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );

      const funnelCounts: Record<string, number> = {};
      for (const entry of analytics) {
        funnelCounts[entry.event] = (funnelCounts[entry.event] || 0) + 1;
      }

      return res.json({
        orders: sortedOrders,
        sizeProfiles: sortedProfiles,
        products,
        funnelCounts,
      });
    } catch (error) {
      console.error('Failed to load admin overview:', error);
      return res.status(500).json({ error: 'Unable to load atelier overview.' });
    }
  });

  app.patch('/api/admin/orders/:id', requireAdmin, async (req, res) => {
    const orderId = String(req.params.id || '').trim();
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      return res.status(400).json({ error: 'Request body must be a JSON object.' });
    }

    const nextStatus = body.status;
    if (nextStatus !== undefined && !VALID_ORDER_STATUSES.has(nextStatus as OrderStatus)) {
      return res.status(400).json({ error: 'Invalid order status.' });
    }

    const nextRefundStatus = body.refundStatus;
    if (
      nextRefundStatus !== undefined &&
      !VALID_REFUND_STATUSES.has(nextRefundStatus as RefundStatus)
    ) {
      return res.status(400).json({ error: 'Invalid refund status.' });
    }

    const staffNotes =
      typeof body.staffNotes === 'string' ? body.staffNotes.trim().slice(0, 1000) : undefined;

    let updatedOrder: OrderRecord | null = null;
    try {
      await enqueueWrite(async () => {
        const orders = await readJsonArray<OrderRecord>(ORDERS_FILE);
        const idx = orders.findIndex((o) => o.id === orderId);
        if (idx === -1) return;
        const current = orders[idx];
        const nextRefundRequest =
          nextRefundStatus !== undefined
            ? {
                status: nextRefundStatus as RefundStatus,
                reason: current.refundRequest?.reason ?? 'Atelier concierge adjustment',
                requestedAt: current.refundRequest?.requestedAt ?? new Date().toISOString(),
                reviewedAt: new Date().toISOString(),
              }
            : current.refundRequest;

        const patched: OrderRecord = {
          ...current,
          status: (nextStatus as OrderStatus) ?? current.status,
          staffNotes: staffNotes !== undefined ? staffNotes : current.staffNotes,
          refundRequest: nextRefundRequest,
        };
        orders[idx] = patched;
        await writeJsonAtomic(ORDERS_FILE, orders);
        updatedOrder = patched;
      });
    } catch (error) {
      console.error('Failed to update order:', error);
      return res.status(500).json({ error: 'Unable to update order enquiry.' });
    }

    if (!updatedOrder) {
      return res.status(404).json({ error: 'Order enquiry not found.' });
    }
    return res.json({ order: updatedOrder });
  });

  app.patch('/api/admin/products/:id', requireAdmin, async (req, res) => {
    const productId = String(req.params.id || '').trim();
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      return res.status(400).json({ error: 'Request body must be a JSON object.' });
    }

    let nextPrice: number | undefined;
    if (body.price !== undefined) {
      const parsed = Number(body.price);
      if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 10_000_000) {
        return res.status(400).json({ error: 'Price must be a positive EUR amount.' });
      }
      nextPrice = Math.round(parsed);
    }

    let nextActive: boolean | undefined;
    if (body.active !== undefined) {
      if (typeof body.active !== 'boolean') {
        return res.status(400).json({ error: 'Product availability must be boolean.' });
      }
      nextActive = body.active;
    }

    let updatedProduct: Product | null = null;
    try {
      await enqueueWrite(async () => {
        const products = await readJsonArray<Product>(PRODUCTS_FILE);
        const idx = products.findIndex((p) => p.id === productId);
        if (idx === -1) return;
        const current = products[idx];
        const patched: Product = {
          ...current,
          price: nextPrice !== undefined ? nextPrice : current.price,
          active: nextActive !== undefined ? nextActive : current.active,
        };
        products[idx] = patched;
        await writeJsonAtomic(PRODUCTS_FILE, products);
        updatedProduct = patched;
      });
    } catch (error) {
      console.error('Failed to update product:', error);
      return res.status(500).json({ error: 'Unable to update product.' });
    }

    if (!updatedProduct) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    return res.json({ product: updatedProduct });
  });

  const VALID_CATEGORIES = new Set<Product['category']>([
    'Outerwear',
    'Tailoring',
    'Shirting',
    'Trousers',
  ]);

  function isSafeProductImageUrl(rawUrl: string): boolean {
    if (!rawUrl) return true;
    if (rawUrl.startsWith('/src/assets/') || rawUrl.startsWith('/assets/')) return true;
    try {
      const parsed = new URL(rawUrl);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
      return false;
    }
  }

  function buildProductSlugId(name: string): string {
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 32) || 'piece';
    return `rn-${slug}-${crypto.randomBytes(2).toString('hex')}`;
  }

  app.post('/api/admin/products', requireAdmin, async (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      return res.status(400).json({ error: 'Request body must be a JSON object.' });
    }

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const category = body.category as Product['category'];
    const price = Number(body.price);
    const description = typeof body.description === 'string' ? body.description.trim() : '';
    const fabric = typeof body.fabric === 'string' ? body.fabric.trim() : '';
    const image = typeof body.image === 'string' ? body.image.trim() : '';
    const active = body.active === undefined ? true : Boolean(body.active);

    if (!name || name.length > 120) {
      return res.status(400).json({ error: 'Product name is required (1–120 characters).' });
    }
    if (!VALID_CATEGORIES.has(category)) {
      return res.status(400).json({
        error: 'Category must be Outerwear, Tailoring, Shirting, or Trousers.',
      });
    }
    if (!Number.isFinite(price) || price <= 0 || price > 10_000_000) {
      return res.status(400).json({ error: 'Price must be a positive EUR amount.' });
    }
    if (!description || description.length > 1000) {
      return res.status(400).json({ error: 'Description is required (1–1000 characters).' });
    }
    if (!fabric || fabric.length > 200) {
      return res.status(400).json({ error: 'Fabric details are required (1–200 characters).' });
    }
    if (!isSafeProductImageUrl(image)) {
      return res.status(400).json({
        error: 'Image URL must be a valid https:// URL or local studio asset path.',
      });
    }

    const rawGuidance = body.measurementGuidance as Record<string, unknown> | undefined;
    const defaultWidthLabel =
      category === 'Trousers'
        ? 'Flat waistband width (side seam to side seam)'
        : 'Chest width laid flat (pit to pit)';
    const defaultLengthLabel =
      category === 'Trousers'
        ? 'Outseam length (waistband top to hem)'
        : 'Garment length (shoulder point to hem)';
    const defaultNote =
      'Measure a similar garment laid flat on a smooth table without pulling the fabric.';

    const newProduct: Product = {
      id: buildProductSlugId(name),
      name,
      category,
      price: Math.round(price),
      currency: 'EUR',
      description,
      fabric,
      image,
      measurementGuidance: {
        widthLabel:
          typeof rawGuidance?.widthLabel === 'string' && rawGuidance.widthLabel.trim()
            ? rawGuidance.widthLabel.trim().slice(0, 140)
            : defaultWidthLabel,
        lengthLabel:
          typeof rawGuidance?.lengthLabel === 'string' && rawGuidance.lengthLabel.trim()
            ? rawGuidance.lengthLabel.trim().slice(0, 140)
            : defaultLengthLabel,
        note:
          typeof rawGuidance?.note === 'string' && rawGuidance.note.trim()
            ? rawGuidance.note.trim().slice(0, 400)
            : defaultNote,
      },
      active,
    };

    try {
      await enqueueWrite(async () => {
        const products = await readJsonArray<Product>(PRODUCTS_FILE);
        products.push(newProduct);
        await writeJsonAtomic(PRODUCTS_FILE, products);
      });
      return res.status(201).json({ product: newProduct });
    } catch (error) {
      console.error('Failed to add product:', error);
      return res.status(500).json({ error: 'Unable to add product.' });
    }
  });

  app.delete('/api/admin/products/:id', requireAdmin, async (req, res) => {
    const productId = String(req.params.id || '').trim();
    let deleted = false;
    try {
      await enqueueWrite(async () => {
        const products = await readJsonArray<Product>(PRODUCTS_FILE);
        const remaining = products.filter((p) => p.id !== productId);
        if (remaining.length === products.length) {
          return;
        }
        await writeJsonAtomic(PRODUCTS_FILE, remaining);
        deleted = true;
      });
    } catch (error) {
      console.error('Failed to remove product:', error);
      return res.status(500).json({ error: 'Unable to remove product.' });
    }

    if (!deleted) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    return res.json({ deletedId: productId });
  });

  // Return 404 JSON for unknown /api routes
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  const serveProductionBundle = () => {
    app.use(
      '/assets',
      express.static(path.join(DIST_DIR, 'assets'), {
        maxAge: '30d',
        immutable: true,
      }),
    );
    app.use(express.static(DIST_DIR));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  };

  if (process.env.NODE_ENV === 'production' || process.argv.includes('--prod')) {
    serveProductionBundle();
  } else {
    try {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
    } catch {
      serveProductionBundle();
    }
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`ROSENOIRE server listening on http://0.0.0.0:${PORT}`);
  });

  const shutdown = () => {
    server.close(() => process.exit(0));
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
