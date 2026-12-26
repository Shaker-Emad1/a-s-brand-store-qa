import { test, expect } from '@playwright/test';
import { ADD_TO_CART_BTN, PRODUCT_ID } from './helpers';

/**
 * Storefront: home page, product listing, search and product detail.
 * Maps to manual cases TC-01 .. TC-09 in test-cases/test-cases.md.
 */
test.describe('Storefront', () => {
  test('TC-01 home page loads in Arabic RTL with the store title', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
    await expect(page).toHaveTitle(/A\.S Brand Store/);
    await expect(page.getByRole('heading', { name: 'الأكثر مبيعاً' })).toBeVisible();
  });

  test('TC-02 home page shows the category grid and product rows', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'تسوق حسب الفئة' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'وصل حديثاً' })).toBeVisible();
    // The page renders real products, each with an add-to-cart control.
    await expect(page.locator(ADD_TO_CART_BTN).first()).toBeVisible();
    expect(await page.locator(ADD_TO_CART_BTN).count()).toBeGreaterThan(3);
  });

  test('TC-03 product listing renders cards, category chips and a result count', async ({ page }) => {
    await page.goto('/products');
    await expect(page.getByRole('heading', { name: 'كل المنتجات' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'الكل' })).toBeVisible();
    // Cards come from the catalogue API, so wait for the first one before counting.
    await expect(page.locator(ADD_TO_CART_BTN).first()).toBeVisible();
    expect(await page.locator(ADD_TO_CART_BTN).count()).toBeGreaterThan(5);
    await expect(page.locator('body')).toContainText(/\d+\s*منتج/);
  });

  test('TC-04 search for a matching term returns results and keeps the query in the URL', async ({ page }) => {
    await page.goto('/products');
    const search = page.locator('input[placeholder*="ابحث"]').first();
    await search.fill('سماعة');
    await search.press('Enter');
    await expect(page).toHaveURL(/[?&]q=/);
    await expect(page.locator('body')).toContainText('نتائج البحث عن');
    await expect(page.locator(ADD_TO_CART_BTN).first()).toBeVisible();
    const countText = (await page.locator('body').innerText()).match(/(\d+)\s*منتج/)?.[1];
    expect(Number(countText)).toBeGreaterThan(0);
    expect(await page.locator(ADD_TO_CART_BTN).count()).toBeGreaterThan(0);
  });

  test('TC-05 search with no matches shows the empty state and a way back to all products', async ({ page }) => {
    await page.goto('/products?q=zzzzqqq');
    await expect(page.locator('body')).toContainText(/0\s*منتج/);
    await expect(page.locator('body')).toContainText('مفيش منتجات مطابقة');
    await expect(page.getByRole('button', { name: 'عرض كل المنتجات' })).toBeVisible();
    expect(await page.locator(ADD_TO_CART_BTN).count()).toBe(0);
  });

  test('TC-06 category chip filters the listing', async ({ page }) => {
    await page.goto('/products');
    await expect(page.locator(ADD_TO_CART_BTN).first()).toBeVisible();
    const countOnPage = async () => Number((await page.locator('body').innerText()).match(/(\d+)\s*منتج/)?.[1]);
    const all = await countOnPage();
    expect(all).toBeGreaterThan(0);

    const chip = page.getByRole('button', { name: /^سماعات\s*\(\d+\)$/ }).first();
    await expect(chip).toBeVisible();
    await chip.click();
    // The chip filters in place: the result count must drop and stay below the full catalogue.
    await expect.poll(countOnPage, { timeout: 15_000 }).toBeLessThan(all);
    const filtered = await countOnPage();
    expect(filtered).toBeGreaterThan(0);

    await page.getByRole('button', { name: 'الكل' }).click();
    await expect.poll(countOnPage, { timeout: 15_000 }).toBe(all);
  });

  test('TC-07 product detail shows name, price, availability and buy actions', async ({ page }) => {
    await page.goto(`/product/${PRODUCT_ID}`);
    const heading = page.getByRole('heading', { level: 1 });
    await expect(heading).toBeVisible();
    expect((await heading.innerText()).trim().length).toBeGreaterThan(3);
    await expect(page.locator('body')).toContainText(/[\d,]+ ج\.م/);
    await expect(page.locator('body')).toContainText(/قطعة متاحة|متوفر/);
    await expect(page.locator(ADD_TO_CART_BTN).first()).toBeVisible();
    await expect(page.getByRole('button', { name: 'شراء الآن' })).toBeVisible();
  });

  test('TC-08 unknown product id shows a friendly "product not found" state', async ({ page }) => {
    const response = await page.goto('/product/99999999');
    await expect(page.locator('body')).toContainText('المنتج غير موجود');
    // Documented as BUG-06: the HTTP status is 200 (soft 404), not 404.
    expect(response?.status()).toBe(200);
  });

  test('TC-09 [BUG-02] product cards should be real links', async ({ page }) => {
    // Known defect: cards are divs with onClick handlers, so there is no href to
    // open in a new tab, crawl or focus with the keyboard. Tracked as BUG-02.
    test.fail();
    await page.goto('/products');
    await expect(page.locator(ADD_TO_CART_BTN).first()).toBeVisible();
    expect(await page.locator('a[href*="/product/"]').count()).toBeGreaterThan(0);
  });
});
