const { defineSecret } = require('firebase-functions/params');
const { onRequest } = require('firebase-functions/v2/https');

const tmdbApiKey = defineSecret('TMDB_API_KEY');
const TMDB_BASE_URL = 'https://api.themoviedb.org/3/';
const ALLOWED_PREFIXES = ['trending/', 'search/multi', 'movie/', 'tv/', 'person/'];

exports.tmdbProxy = onRequest(
  {
    region: 'us-central1',
    secrets: [tmdbApiKey],
    cors: true,
  },
  async (req, res) => {
    if (req.method !== 'GET') {
      res.status(405).json({ message: 'Method not allowed.' });
      return;
    }

    const upstreamPath = (req.url || '').replace(/^\/api\/tmdb\/?/, '').replace(/^\//, '');
    const pathWithoutQuery = upstreamPath.split('?')[0];
    const isAllowed = ALLOWED_PREFIXES.some((prefix) => pathWithoutQuery.startsWith(prefix));
    if (!isAllowed) {
      res.status(403).json({ message: 'Endpoint not permitted.' });
      return;
    }

    const apiKey = tmdbApiKey.value() || process.env.TMDB_API_KEY || '';
    if (!apiKey) {
      res.status(500).json({ message: 'TMDB_API_KEY secret is not configured.' });
      return;
    }

    const targetUrl = new URL(upstreamPath, TMDB_BASE_URL);
    targetUrl.searchParams.set('api_key', apiKey);

    try {
      const upstreamRes = await fetch(targetUrl.toString(), {
        headers: { Accept: 'application/json' },
      });
      const contentType = upstreamRes.headers.get('content-type') || 'application/json';
      const body = await upstreamRes.text();
      res.status(upstreamRes.status).set('Content-Type', contentType).send(body);
    } catch {
      res.status(502).json({ message: 'Failed to reach TMDB upstream.' });
    }
  },
);
