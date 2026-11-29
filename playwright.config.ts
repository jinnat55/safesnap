import { defineConfig } from '@playwright/test';

const local = process.env.CI ? false : true;

export default defineConfig({
  testDir: 'e2e',
  timeout: 60_000,
  retries: process.env.CI ? 1 : 0,
  workers: 2,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:4180',
    launchOptions: {
      executablePath: local && process.env.CHROME_PATH ? process.env.CHROME_PATH : undefined,
      args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
    },
  },
  webServer: {
    // Preview build: forces the clearly-labelled mock scanner, so tests run without Nano or a network.
    command: 'VITE_DESIGN_PREVIEW=true npx vite build --outDir dist-e2e && npx vite preview --outDir dist-e2e --port 4180 --host 127.0.0.1 --strictPort',
    url: 'http://127.0.0.1:4180',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
