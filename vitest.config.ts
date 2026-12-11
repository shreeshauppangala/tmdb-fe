import path from 'node:path';
import { fileURLToPath } from 'node:url';

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const ROOT_DIR = path.dirname(fileURLToPath(import.meta.url));
const SRC_DIR = path.resolve(ROOT_DIR, 'src');

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      api: path.resolve(SRC_DIR, 'api'),
      components: path.resolve(SRC_DIR, 'components'),
      constants: path.resolve(SRC_DIR, 'constants'),
      Views: path.resolve(SRC_DIR, 'Views'),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/setupTests.ts',
  },
});
