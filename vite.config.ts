/**
 * Settings for Vite (builds and serves the browser app) and Vitest (runs the tests).
 */
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

/** The port the local server listens on during development (see src/server/main.ts). */
const SERVER_PORT = Number(process.env.PORT ?? 4317);

export default defineConfig({
  root: 'src/client',
  plugins: [react()],
  build: {
    outDir: '../../dist/client',
    emptyOutDir: true,
  },
  server: {
    // During development Vite serves the browser app and passes /api requests on to
    // the local server. The slash at the end matters: without it, this would also
    // catch the app's own api.ts file.
    proxy: {
      '/api/': `http://127.0.0.1:${SERVER_PORT}`,
    },
  },
  test: {
    root: '.',
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
  },
});
