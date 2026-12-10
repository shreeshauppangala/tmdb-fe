const http = require('http');
const https = require('https');

const getBaseUrl = () => {
  const raw =
    process.env.TMDB_BASE_URL ||
    process.env.REACT_APP_BASE_URL ||
    'https://api.themoviedb.org/3/';
  return raw.endsWith('/') ? raw : `${raw}/`;
};

module.exports = (app) => {
  const baseUrl = getBaseUrl();

  app.use('/api/tmdb', (req, res) => {
    const apiKey = process.env.TMDB_API_KEY || process.env.REACT_APP_API_KEY || '';
    if (!apiKey) {
      res.status(500).json({ message: 'TMDB_API_KEY is not configured on the server.' });
      return;
    }

    const upstreamPath = (req.url || '').replace(/^\//, '');
    const targetUrl = new URL(upstreamPath, baseUrl);
    targetUrl.searchParams.set('api_key', apiKey);

    const client = targetUrl.protocol === 'http:' ? http : https;
    const upstreamReq = client.request(
      targetUrl,
      {
        method: req.method,
        headers: {
          Accept: 'application/json',
        },
      },
      (upstreamRes) => {
        res.status(upstreamRes.statusCode || 502);
        if (upstreamRes.headers['content-type']) {
          res.setHeader('Content-Type', upstreamRes.headers['content-type']);
        }
        upstreamRes.pipe(res);
      },
    );

    upstreamReq.on('error', () => {
      res.status(502).json({ message: 'Failed to reach TMDB upstream.' });
    });

    upstreamReq.end();
  });
};
