/* =========================================================
   Choko Berry API
   - Public:  GET  /api/products
   - Admin:   POST /api/admin/login            { password } -> { token }
              GET  /api/admin/products
              POST /api/admin/products         create
              PUT  /api/admin/products/:id     update
              DELETE /api/admin/products/:id   delete
              POST /api/admin/upload           { dataUrl } -> { url }
   Products live in data/products.json, photos in data/uploads/.
   In production it also serves the built site from dist/.
   ========================================================= */
import express from 'express';
import crypto from 'node:crypto';
import path from 'node:path';
import { existsSync } from 'node:fs';
import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { PRODUCTS as SEED } from '../src/data/products.js';
import { CATEGORIES, cleanArt } from '../src/data/catalog.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = path.join(ROOT, 'data');
const DB_FILE = path.join(DATA, 'products.json');
const UPLOADS = path.join(DATA, 'uploads');
const DIST = path.join(ROOT, 'dist');
const PORT = Number(process.env.PORT) || 3001;
const PASSWORD = process.env.ADMIN_PASSWORD || 'chokoberry@admin';
const TOKEN_HOURS = 12;

if (!process.env.ADMIN_PASSWORD) console.warn('⚠️  ADMIN_PASSWORD not set: using the default password. Set it in .env');

await mkdir(UPLOADS, { recursive: true });

/* ---------- secret for signing admin tokens (persisted so logins survive restarts) ---------- */
const SECRET_FILE = path.join(DATA, '.secret');
const SECRET = process.env.ADMIN_SECRET || (existsSync(SECRET_FILE)
  ? (await readFile(SECRET_FILE, 'utf8')).trim()
  : await (async () => { const s = crypto.randomBytes(32).toString('hex'); await writeFile(SECRET_FILE, s, { mode: 0o600 }); return s; })());

const sign = (v) => crypto.createHmac('sha256', SECRET).update(String(v)).digest('hex');
const makeToken = () => { const exp = Date.now() + TOKEN_HOURS * 3600e3; return `${exp}.${sign(exp)}`; };
const safeEqual = (a, b) => {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};
function verifyToken(token) {
  const [exp, sig] = String(token || '').split('.');
  return !!exp && !!sig && Number(exp) > Date.now() && safeEqual(sig, sign(exp));
}

/* ---------- tiny JSON store with serialized, atomic writes ---------- */
let products = [];
if (existsSync(DB_FILE)) products = JSON.parse(await readFile(DB_FILE, 'utf8'));
else {
  products = SEED.map((p) => ({ ...p, inStock: true, visible: true }));
  await writeFile(DB_FILE, JSON.stringify(products, null, 2));
  console.log(`Seeded ${products.length} products into data/products.json`);
}
let writing = Promise.resolve();
const persist = () => (writing = writing.then(async () => {
  const tmp = DB_FILE + '.tmp';
  await writeFile(tmp, JSON.stringify(products, null, 2));
  await rename(tmp, DB_FILE);
}));

/* ---------- validation ---------- */
const CAT_KEYS = CATEGORIES.map(([k]) => k);
const str = (v, max) => String(v ?? '').trim().slice(0, max);
const money = (v) => { const n = Math.round(Number(v)); return Number.isFinite(n) && n >= 0 && n <= 1e7 ? n : null; };
const okImage = (v) => typeof v === 'string' && (/^\/uploads\/[a-f0-9]{24}\.(jpg|png|webp)$/.test(v) || /^https:\/\/[^\s"'<>]+$/.test(v));

function cleanProduct(b) {
  const name = str(b.name, 80);
  if (!name) return { error: 'Product name is required' };
  const price = money(b.price);
  if (price === null || price === 0) return { error: 'Enter a valid price' };
  const cats = Array.isArray(b.cats) ? b.cats.filter((c) => CAT_KEYS.includes(c)) : [];
  if (!cats.length) return { error: 'Pick at least one category' };
  const mrp = b.mrp === '' || b.mrp == null ? null : money(b.mrp);
  return {
    value: {
      name,
      sub: str(b.sub, 80),
      desc: str(b.desc, 400),
      price,
      mrp: mrp && mrp > price ? mrp : null,
      cats,
      tag: str(b.tag, 20),
      image: okImage(b.image) ? b.image : '',
      art: cleanArt(b.art),
      inStock: b.inStock !== false,
      visible: b.visible !== false
    }
  };
}
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'item';

async function removeUpload(url) {
  if (typeof url === 'string' && url.startsWith('/uploads/') && !products.some((p) => p.image === url)) {
    await unlink(path.join(UPLOADS, path.basename(url))).catch(() => {});
  }
}

/* ---------- app ---------- */
const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '8mb' }));

const auth = (req, res, next) => {
  const token = (req.headers.authorization || '').replace(/^Bearer /, '');
  if (!verifyToken(token)) return res.status(401).json({ error: 'Please log in again' });
  next();
};

app.get('/api/products', (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json(products.filter((p) => p.visible !== false));
});

// simple brute-force slowdown
const fails = new Map();
app.post('/api/admin/login', async (req, res) => {
  const ip = req.ip, f = fails.get(ip) || { n: 0, t: 0 };
  if (f.n >= 5 && Date.now() - f.t < 60e3) return res.status(429).json({ error: 'Too many attempts. Wait a minute.' });
  if (!safeEqual(req.body?.password ?? '', PASSWORD)) {
    fails.set(ip, { n: f.n + 1, t: Date.now() });
    await new Promise((r) => setTimeout(r, 600));
    return res.status(401).json({ error: 'Wrong password' });
  }
  fails.delete(ip);
  res.json({ token: makeToken() });
});

app.get('/api/admin/products', auth, (req, res) => res.json(products));

app.post('/api/admin/products', auth, async (req, res) => {
  const { value, error } = cleanProduct(req.body || {});
  if (error) return res.status(400).json({ error });
  let id = slug(value.name);
  while (products.some((p) => p.id === id)) id = `${slug(value.name)}-${crypto.randomBytes(2).toString('hex')}`;
  const product = { id, ...value, createdAt: Date.now() };
  products.unshift(product);
  await persist();
  res.status(201).json(product);
});

app.put('/api/admin/products/:id', auth, async (req, res) => {
  const i = products.findIndex((p) => p.id === req.params.id);
  if (i === -1) return res.status(404).json({ error: 'Product not found' });
  const { value, error } = cleanProduct({ ...products[i], ...req.body });
  if (error) return res.status(400).json({ error });
  const old = products[i].image;
  products[i] = { ...products[i], ...value, updatedAt: Date.now() };
  await persist();
  if (old !== value.image) await removeUpload(old);
  res.json(products[i]);
});

app.delete('/api/admin/products/:id', auth, async (req, res) => {
  const i = products.findIndex((p) => p.id === req.params.id);
  if (i === -1) return res.status(404).json({ error: 'Product not found' });
  const [gone] = products.splice(i, 1);
  await persist();
  await removeUpload(gone.image);
  res.json({ ok: true });
});

app.post('/api/admin/upload', auth, async (req, res) => {
  const m = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(req.body?.dataUrl || '');
  if (!m) return res.status(400).json({ error: 'Upload a PNG, JPG or WEBP image' });
  const buf = Buffer.from(m[2], 'base64');
  if (buf.length > 5 * 1024 * 1024) return res.status(413).json({ error: 'Image must be under 5 MB' });
  const name = `${crypto.randomBytes(12).toString('hex')}.${m[1] === 'jpeg' ? 'jpg' : m[1]}`;
  await writeFile(path.join(UPLOADS, name), buf);
  res.status(201).json({ url: `/uploads/${name}` });
});

app.use('/uploads', express.static(UPLOADS, { maxAge: '30d', immutable: true }));

// production: serve the built website
if (existsSync(DIST)) {
  app.use(express.static(DIST, { index: false }));
  app.use((req, res, next) => (req.method === 'GET' && !req.path.startsWith('/api') ? res.sendFile(path.join(DIST, 'index.html')) : next()));
}

app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.type === 'entity.too.large' ? 'Image too large' : 'Server error' });
});

app.listen(PORT, () => console.log(`🍫 API running on http://localhost:${PORT}`));
