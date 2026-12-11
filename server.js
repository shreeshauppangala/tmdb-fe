import fs from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.dirname(fileURLToPath(import.meta.url));

const loadEnvFile = () => {
  const envPath = path.join(ROOT_DIR, '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  lines.forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex <= 0) return;
    const key = trimmed.slice(0, eqIndex).trim();
    const rawVal = trimmed.slice(eqIndex + 1).trim();
    const value = rawVal.replace(/^['"]|['"]$/g, '');
    if (!process.env[key]) {
      process.env[key] = value;
    }
  });
};

loadEnvFile();

const PORT = Number(process.env.PORT) || 3000;
const BUILD_DIR = path.join(ROOT_DIR, 'build');
const API_KEY = process.env.TMDB_API_KEY || process.env.REACT_APP_API_KEY || '';
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || '*';
const ALLOWED_PREFIXES = ['trending/', 'search/multi', 'movie/', 'tv/', 'person/'];
const RAW_BASE_URL =
  process.env.TMDB_BASE_URL || process.env.REACT_APP_BASE_URL || 'https://api.themoviedb.org/3/';
const BASE_URL = RAW_BASE_URL.endsWith('/') ? RAW_BASE_URL : `${RAW_BASE_URL}/`;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

const getCorsHeaders = (req) => ({
  'Access-Control-Allow-Origin':
    ALLOWED_ORIGIN === '*' ? req.headers.origin || '*' : ALLOWED_ORIGIN,
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
});

const proxyTmdb = (req, res) => {
  const corsHeaders = getCorsHeaders(req);

  if (req.method === 'OPTIONS') {
    res.writeHead(204, corsHeaders);
    res.end();
    return;
  }

  if (req.method !== 'GET') {
    res.writeHead(405, { ...corsHeaders, 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: 'Method not allowed.' }));
    return;
  }

  if (!API_KEY) {
    res.writeHead(500, { ...corsHeaders, 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: 'TMDB_API_KEY is not configured on the server.' }));
    return;
  }

  const upstreamPath = (req.url || '').replace(/^\/api\/tmdb\/?/, '').replace(/^\//, '');
  const pathWithoutQuery = upstreamPath.split('?')[0];
  if (!ALLOWED_PREFIXES.some((prefix) => pathWithoutQuery.startsWith(prefix))) {
    res.writeHead(403, { ...corsHeaders, 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: 'Endpoint not permitted.' }));
    return;
  }

  const targetUrl = new URL(upstreamPath, BASE_URL);
  targetUrl.searchParams.set('api_key', API_KEY);

  const client = targetUrl.protocol === 'http:' ? http : https;
  const upstreamReq = client.request(
    targetUrl,
    {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    },
    (upstreamRes) => {
      res.writeHead(upstreamRes.statusCode || 502, {
        ...corsHeaders,
        'Content-Type': upstreamRes.headers['content-type'] || 'application/json',
      });
      upstreamRes.pipe(res);
    },
  );

  upstreamReq.on('error', () => {
    res.writeHead(502, { ...corsHeaders, 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: 'Failed to reach TMDB upstream.' }));
  });

  upstreamReq.end();
};

const serveStatic = (req, res) => {
  const reqPath = (req.url || '/').split('?')[0];
  const safePath = path.normalize(reqPath).replace(/^(\.\.[/\\])+/, '');
  let filePath = path.join(BUILD_DIR, safePath === '/' ? 'index.html' : safePath);

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(BUILD_DIR, 'index.html');
  }

  const ext = path.extname(filePath);
  res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
};

const server = http.createServer((req, res) => {
  const url = req.url || '/';
  if (url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true }));
    return;
  }
  if (url.startsWith('/api/tmdb')) {
    proxyTmdb(req, res);
    return;
  }
  serveStatic(req, res);
});

server.listen(PORT, () => {
  process.stdout.write(`Server running at http://localhost:${PORT}\n`);
});
