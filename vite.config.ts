import path from 'node:path';
import { fileURLToPath } from 'node:url';

import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, Plugin } from 'vite';

const ROOT_DIR = path.dirname(fileURLToPath(import.meta.url));
const SRC_DIR = path.resolve(ROOT_DIR, 'src');

const tmdbApiGuardPlugin = (apiKey: string): Plugin => ({
  name: 'tmdb-api-guard',
  configureServer: (server) => {
    server.middlewares.use('/api/tmdb', (_req, res, next) => {
      if (!apiKey) {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ message: 'TMDB_API_KEY is not configured on the server.' }));
        return;
      }
      next();
    });
  },
});

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ROOT_DIR, '');
  const apiKey = env.TMDB_API_KEY || env.REACT_APP_API_KEY || '';
  const rawBaseUrl =
    env.TMDB_BASE_URL || env.REACT_APP_BASE_URL || 'https://api.themoviedb.org/3/';
  const parsedUrl = new URL(rawBaseUrl);
  const basePath = parsedUrl.pathname.replace(/\/$/, '');

  return {
    plugins: [react(), tmdbApiGuardPlugin(apiKey)],
    resolve: {
      alias: {
        api: path.resolve(SRC_DIR, 'api'),
        components: path.resolve(SRC_DIR, 'components'),
        constants: path.resolve(SRC_DIR, 'constants'),
        Views: path.resolve(SRC_DIR, 'Views'),
      },
    },
    server: {
      open: true,
      proxy: {
        '/api/tmdb': {
          target: parsedUrl.origin,
          changeOrigin: true,
          rewrite: (reqPath) => reqPath.replace(/^\/api\/tmdb/, basePath),
          configure: (proxy) => {
            proxy.on('proxyReq', (proxyReq) => {
              const separator = proxyReq.path.includes('?') ? '&' : '?';
              proxyReq.path = `${proxyReq.path}${separator}api_key=${encodeURIComponent(apiKey)}`;
            });
          },
        },
      },
    },
    build: {
      outDir: 'build',
      sourcemap: false,
    },
  };
});
