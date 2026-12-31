import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DADOS_DIR = path.join(__dirname, 'dados');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  next();
});

// Cache em memória de arquivos comprimidos (invalidado automaticamente por mtimeMs + size).
const assetCache = new Map();

function loadAsset(filePath) {
  const stat = fs.statSync(filePath);
  if (!stat.isFile()) return null;
  const cached = assetCache.get(filePath);
  if (cached && cached.mtimeMs === stat.mtimeMs && cached.size === stat.size) {
    return cached;
  }
  const raw = fs.readFileSync(filePath);
  const gzip = zlib.gzipSync(raw, { level: zlib.constants.Z_DEFAULT_COMPRESSION });
  const etag = `"${stat.size.toString(16)}-${crypto.createHash('sha1').update(raw).digest('hex').slice(0, 12)}"`;
  const entry = { mtimeMs: stat.mtimeMs, size: stat.size, raw, gzip, etag };
  assetCache.set(filePath, entry);
  return entry;
}

function sendCompressed(req, res, filePath, contentType, cacheControl = 'no-cache') {
  let asset;
  try {
    asset = loadAsset(filePath);
  } catch {
    return false;
  }
  if (!asset) return false;

  res.setHeader('Content-Type', contentType);
  res.setHeader('Cache-Control', cacheControl);
  res.setHeader('ETag', asset.etag);
  res.setHeader('Vary', 'Accept-Encoding');

  const inm = req.headers['if-none-match'];
  if (inm && inm.split(',').map((t) => t.trim()).some((t) => t === asset.etag || t === `W/${asset.etag}` || t === '*')) {
    res.status(304).end();
    return true;
  }

  const acceptGzip = /\bgzip\b/i.test(String(req.headers['accept-encoding'] || ''));
  const body = acceptGzip ? asset.gzip : asset.raw;
  if (acceptGzip) res.setHeader('Content-Encoding', 'gzip');
  res.setHeader('Content-Length', String(body.length));
  if (req.method === 'HEAD') {
    res.status(200).end();
  } else {
    res.status(200).end(body);
  }
  return true;
}

// Serve dados/*.json com gzip em cache + ETag/304 (evita re-download de ~1,75 MB a cada acesso).
app.use('/dados', (req, res, next) => {
  if ((req.method !== 'GET' && req.method !== 'HEAD') || !req.path.endsWith('.json')) {
    return next();
  }
  let decoded;
  try {
    decoded = decodeURIComponent(req.path);
  } catch {
    return res.status(400).end();
  }
  const relPath = decoded.replace(/^\/+/, '');
  if (!relPath || relPath.startsWith('.') || relPath.includes('/.')) {
    return res.status(404).end();
  }
  const resolved = path.resolve(DADOS_DIR, relPath);
  const rel = path.relative(DADOS_DIR, resolved);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) {
    return res.status(404).end();
  }
  if (sendCompressed(req, res, resolved, 'application/json; charset=utf-8', 'no-cache')) {
    return;
  }
  return next();
});

app.use('/dados', express.static(DADOS_DIR, {
  dotfiles: 'ignore',
  fallthrough: true,
  setHeaders: (res) => res.setHeader('Cache-Control', 'no-cache'),
}));

// Arquivos do app instalável (PWA); a lista é explícita para não expor o server.js nem outros arquivos do projeto.
app.use('/icons', express.static(path.join(__dirname, 'icons'), {
  dotfiles: 'ignore',
  fallthrough: false,
  maxAge: '7d',
}));

app.get('/manifest.webmanifest', (req, res) => {
  if (!sendCompressed(req, res, path.join(__dirname, 'manifest.webmanifest'), 'application/manifest+json; charset=utf-8', 'no-cache')) {
    res.status(404).end();
  }
});

app.get('/sw.js', (req, res) => {
  if (!sendCompressed(req, res, path.join(__dirname, 'sw.js'), 'application/javascript; charset=utf-8', 'no-cache')) {
    res.status(404).end();
  }
});

app.get(['/', '/index.html'], (req, res) => {
  if (!sendCompressed(req, res, path.join(__dirname, 'index.html'), 'text/html; charset=utf-8', 'no-cache')) {
    res.status(404).end();
  }
});

app.get('*', (req, res) => {
  if (req.path.includes('.')) {
    return res.status(404).end();
  }
  if (!sendCompressed(req, res, path.join(__dirname, 'index.html'), 'text/html; charset=utf-8', 'no-cache')) {
    res.status(404).end();
  }
});

app.listen(PORT, HOST, () => {
  console.log(`Prontim v2 listening on http://${HOST}:${PORT}`);
});
