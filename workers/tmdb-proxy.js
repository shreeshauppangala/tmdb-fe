const TMDB_BASE_URL = 'https://api.themoviedb.org/3/';
const ALLOWED_PREFIXES = ['trending/', 'search/multi', 'movie/', 'tv/', 'person/'];

const buildCorsHeaders = (origin, allowedOrigin) => ({
  'Access-Control-Allow-Origin': allowedOrigin || origin || '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
});

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '*';
    const corsHeaders = buildCorsHeaders(origin, env.ALLOWED_ORIGIN);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (request.method !== 'GET') {
      return new Response(JSON.stringify({ message: 'Method not allowed.' }), {
        status: 405,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const url = new URL(request.url);
    const upstreamPath = `${url.pathname.replace(/^\/api\/tmdb\/?/, '')}${url.search}`;
    const pathWithoutQuery = upstreamPath.split('?')[0].replace(/^\//, '');

    if (!ALLOWED_PREFIXES.some((prefix) => pathWithoutQuery.startsWith(prefix))) {
      return new Response(JSON.stringify({ message: 'Endpoint not permitted.' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (!env.TMDB_API_KEY) {
      return new Response(JSON.stringify({ message: 'TMDB_API_KEY secret is not configured.' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const targetUrl = new URL(upstreamPath.replace(/^\//, ''), TMDB_BASE_URL);
    targetUrl.searchParams.set('api_key', env.TMDB_API_KEY);

    const upstreamRes = await fetch(targetUrl.toString(), {
      headers: { Accept: 'application/json' },
    });
    const body = await upstreamRes.text();

    return new Response(body, {
      status: upstreamRes.status,
      headers: {
        ...corsHeaders,
        'Content-Type': upstreamRes.headers.get('content-type') || 'application/json',
      },
    });
  },
};
