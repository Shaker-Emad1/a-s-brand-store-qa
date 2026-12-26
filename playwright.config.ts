import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright config for the A.S Brand Store QA suite.
 *
 * The suite runs against the LIVE storefront, so it is read-mostly by design:
 * every checkout test blocks the order API (see tests/helpers.ts -> blockOrderRequests),
 * so no real order can ever be created by a test run.
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 1,
  workers: 2,
  reporter: [['list'], ['html', { open: 'never' }]],
  timeout: 60_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL: 'https://a-s-brand-store-2vit.vercel.app',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    locale: 'ar-EG',
    timezoneId: 'Africa/Cairo',
    viewport: { width: 1366, height: 900 },
  },
  projects: [
    {
      name: 'chromium-desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 900 } },
    },
  ],
});
