import { test, expect } from '@playwright/test';
import { CART_MINUS, CART_PLUS, CART_REMOVE, addProductToCart } from './helpers';

/**
 * RTL layout, responsive behaviour, accessibility and console health.
 * Maps to manual cases TC-26 .. TC-31 in test-cases/test-cases.md.
 */
const PAGES = ['/', '/products', '/product/64', '/cart', '/checkout'];

test.describe('Layout, RTL and accessibility', () => {
  test('TC-26 every page is served as Arabic RTL', async ({ page }) => {
    for (const path of PAGES) {
      await page.goto(path);
      await expect(page.locator('html'), `${path} should be RTL`).toHaveAttribute('dir', 'rtl');
      await expect(page.locator('html'), `${path} should be Arabic`).toHaveAttribute('lang', 'ar');
    }
  });

  test('TC-27 no horizontal overflow at mobile, tablet and desktop widths', async ({ page }) => {
    for (const width of [390, 768, 1366]) {
      await page.setViewportSize({ width, height: 844 });
      for (const path of ['/', '/products', '/cart']) {
        await page.goto(path);
        await page.waitForTimeout(1200);
        const { scrollWidth, innerWidth } = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
        }));
        expect(scrollWidth, `${path} overflows at ${width}px`).toBeLessThanOrEqual(innerWidth + 1);
      }
    }
  });

  test('TC-28 product images carry alt text', async ({ page }) => {
    await page.goto('/products');
    await page.waitForTimeout(2000);
    const images = await page.locator('img').evaluateAll((imgs) =>
      imgs.map((img) => ({ alt: img.getAttribute('alt'), width: (img as HTMLImageElement).naturalWidth })),
    );
    expect(images.length).toBeGreaterThan(0);
    const withoutAlt = images.filter((img) => !img.alt);
    expect(withoutAlt, 'images must have alt text').toHaveLength(0);
  });

  test('TC-29 no console errors on the main pages', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
    for (const path of PAGES) {
      await page.goto(path);
      await page.waitForTimeout(1800);
    }
    expect(errors, `console errors: ${errors.join(' | ')}`).toHaveLength(0);
  });

  test('TC-30 the cart quantity controls expose accessible names', async ({ page }) => {
    // Known defect: on /cart the +, - and delete controls are icon-only buttons with no
    // aria-label (the cart drawer versions do have labels). Tracked as BUG-05.
    test.fail();
    await addProductToCart(page);
    await page.goto('/cart');
    for (const selector of [CART_PLUS, CART_MINUS, CART_REMOVE]) {
      const control = page.locator(selector).first();
      await expect(control).toBeVisible();
      expect(await control.getAttribute('aria-label'), `${selector} needs an accessible name`).toBeTruthy();
    }
  });

  test('TC-31 keyboard users can reach the buy actions on a product page', async ({ page }) => {
    await page.goto('/product/64');
    const add = page.getByRole('button', { name: 'أضف إلى السلة' }).first();
    await add.focus();
    await expect(add).toBeFocused();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(800);
    await expect(page.getByRole('button', { name: 'السلة', exact: true })).toContainText('1');
  });
});
