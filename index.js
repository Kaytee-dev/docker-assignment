const express = require('express');
const crypto = require('crypto');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const BASE_URL = (process.env.BASE_URL || 'http://localhost:3000').replace(/\/$/, '');

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const links = new Map();

const fs = require('fs');
const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, 'data', 'links.json');

try {
  for (const l of JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'))) links.set(l.code, l);
} catch {}

const save = () => {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify([...links.values()]));
};

const generateCode = () => {
  let code;
  do {
    code = Array.from({ length: 6 }, () => CHARS[crypto.randomInt(CHARS.length)]).join('');
  } while (links.has(code));
  return code;
};

const isValidUrl = (value) => {
  try {
    const { protocol } = new URL(value);
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
};

const toResponse = (link) => ({ ...link, shortUrl: `${BASE_URL}/${link.code}` });

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.post('/api/shorten', (req, res) => {
  const { url } = req.body || {};
  if (!url || !isValidUrl(url)) {
    return res.status(400).json({ error: 'A valid http or https URL is required' });
  }
  const link = { code: generateCode(), url, clicks: 0, createdAt: new Date().toISOString() };
  links.set(link.code, link);
  save();
  res.status(201).json(toResponse(link));
});

app.get('/api/links', (req, res) => {
  const all = [...links.values()]
    .map(toResponse)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.json(all);
});

// Must stay last: catch-all for short codes
app.get('/:code', (req, res) => {
  const link = links.get(req.params.code);
  if (!link) return res.status(404).json({ error: 'Short link not found' });
  link.clicks += 1;
  save();
  res.redirect(302, link.url);
});

const server = app.listen(PORT, () => {
  console.log(`Listening on port ${PORT}`);
});

const shutdown = (signal) => {
  console.log(`${signal} received, shutting down`);
  server.close(() => process.exit(0));
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
