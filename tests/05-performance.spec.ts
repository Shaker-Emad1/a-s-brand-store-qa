import { test, expect } from '@playwright/test';
import { API_URL } from './helpers';

/**
 * Page performance and service health.
 * Maps to manual cases TC-32 .. TC-34 in test-cases/test-cases.md.
 *
 * Budgets are deliberately generous: the store is a client-rendered SPA behind a CDN
 * and the suite runs from a shared CI-class machine, so these catch regressions
 * (a sleeping API, a missing CDN, a runaway bundle) rather than shave milliseconds.
 */
test.describe('Performance and service health', () => {
  test('TC-32 home page reaches DOMContentLoaded quickly', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    const metrics = await page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      return {
        ttfb: Math.round(nav.responseStart),
        domContentLoaded: Math.round(nav.domContentLoadedEventEnd),
        load: Math.round(nav.loadEventEnd),
      };
    });
    expect(metrics.ttfb, `TTFB was ${metrics.ttfb}ms`).toBeLessThan(2500);
    expect(metrics.domContentLoaded, `DOMContentLoaded was ${metrics.domContentLoaded}ms`).toBeLessThan(6000);
  });

  test('TC-33 the home page stays within a reasonable request and transfer budget', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    await page.waitForTimeout(1500);
    const stats = await page.evaluate(() => {
      const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
      return {
        requests: resources.length,
        transferKB: Math.round(resources.reduce((total, entry) => total + (entry.transferSize || 0), 0) / 1024),
      };
    });
    expect(stats.requests, `requests: ${stats.requests}`).toBeLessThan(80);
    expect(stats.transferKB, `transfer: ${stats.transferKB}KB`).toBeLessThan(4096);
  });

  test('TC-34 the store API reports healthy', async ({ request }) => {
    const response = await request.get(`${API_URL}/health`);
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.status).toBe('healthy');
  });

  test('TC-35 the catalogue API returns products with prices and stock', async ({ request }) => {
    const response = await request.get(`${API_URL}/products?page=1&pageSize=10`);
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(Array.isArray(body.items)).toBe(true);
    expect(body.items.length).toBeGreaterThan(0);
    for (const product of body.items.slice(0, 5)) {
      expect(typeof product.name).toBe('string');
      expect(Number(product.price)).toBeGreaterThan(0);
      expect(product.stock).toBeGreaterThanOrEqual(0);
    }
  });
});
