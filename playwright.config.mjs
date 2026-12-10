import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  testMatch: '*.spec.mjs',
  use: {
    baseURL: 'http://127.0.0.1:4173',
    channel: process.env.NIGHTLUX_BROWSER || undefined,
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --strictPort',
    port: 4173,
  },
});
