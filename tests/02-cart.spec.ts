import { test, expect } from '@playwright/test';
import {
  ADD_TO_CART_BTN,
  CART_MINUS,
  CART_PLUS,
  CART_REMOVE,
  FREE_SHIPPING_OVER,
  PRODUCT_PRICE,
  SHIPPING_FEE,
  addProductToCart,
  cartSummaryText,
  cartTotalQuantity,
  openProduct,
  readCart,
} from './helpers';

/**
 * Cart behaviour: add, quantity, totals, shipping rule, removal, persistence.
 * Maps to manual cases TC-10 .. TC-17 in test-cases/test-cases.md.
 * The cart is client-side (localStorage), so nothing here touches the store database.
 */
test.describe('Cart', () => {
  test('TC-10 adding a product updates the header cart badge', async ({ page }) => {
    await openProduct(page);
    const badge = page.getByRole('button', { name: 'السلة', exact: true });
    await expect(badge).toBeVisible();
    await page.locator(ADD_TO_CART_BTN).first().click();
    await page.waitForTimeout(800);
    await expect(badge).toContainText('1');
    expect(await cartTotalQuantity(page)).toBe(1);
  });

  test('TC-11 cart lists the item with correct subtotal and total', async ({ page }) => {
    await addProductToCart(page);
    const summary = await cartSummaryText(page);
    expect(summary).toContain(`${PRODUCT_PRICE} ج.م`);
    expect(summary).toContain('المجموع الفرعي');
    expect(summary).toContain(`الإجمالي`);
    // 1 x 445 + 50 shipping = 495
    expect(summary).toContain(`${PRODUCT_PRICE + SHIPPING_FEE} ج.م`);
  });

  test('TC-12 shipping is 50 EGP up to 3000 EGP and free above it', async ({ page }) => {
    await addProductToCart(page);
    // 445 EGP: below the free-shipping threshold -> 50 EGP shipping, with a nudge to the threshold.
    let summary = await cartSummaryText(page);
    expect(summary).toContain(`${SHIPPING_FEE} ج.م`);
    expect(summary).toContain('ويبقى الشحن مجاني');

    // 7 x 445 = 3115 EGP: above the threshold -> free shipping.
    for (let i = 0; i < 6; i++) {
      await page.locator(CART_PLUS).first().click();
      await page.waitForTimeout(250);
    }
    await page.waitForTimeout(800);
    summary = await cartSummaryText(page);
    expect(summary).toContain('مجاني');
    expect(summary).toContain('مبروك');
    expect(summary).not.toContain(`${SHIPPING_FEE} ج.م`);
  });

  test('TC-13 quantity increase on the cart page updates the subtotal', async ({ page }) => {
    await addProductToCart(page);
    await page.goto('/cart');
    await page.locator(CART_PLUS).first().click();
    await page.waitForTimeout(900);
    const cart = await readCart(page);
    expect(cart[0].quantity).toBe(2);
    const summary = await cartSummaryText(page);
    expect(summary).toContain(`${PRODUCT_PRICE * 2} ج.م`);
  });

  test('TC-14 quantity decrease on the cart page lowers the subtotal', async ({ page }) => {
    await addProductToCart(page);
    await page.goto('/cart');
    await page.locator(CART_PLUS).first().click();
    await page.waitForTimeout(700);
    await page.locator(CART_MINUS).first().click();
    await page.waitForTimeout(900);
    const cart = await readCart(page);
    expect(cart[0].quantity).toBe(1);
    expect(await cartSummaryText(page)).toContain(`${PRODUCT_PRICE} ج.م`);
  });

  test('TC-15 removing the only item empties the cart', async ({ page }) => {
    await addProductToCart(page);
    await page.goto('/cart');
    await page.locator(CART_REMOVE).first().click();
    await page.waitForTimeout(900);
    expect(await readCart(page)).toHaveLength(0);
    await expect(page.locator('body')).toContainText('سلة التسوق فارغة');
  });

  test('TC-16 an empty cart shows the empty state and a browse CTA', async ({ page }) => {
    await page.goto('/cart');
    await expect(page.locator('body')).toContainText('سلة التسوق فارغة');
    await expect(page.locator('body')).toContainText('لم تضف أي منتجات بعد');
    await page
      .getByRole('button', { name: 'تصفح المنتجات' })
      .or(page.getByRole('link', { name: 'تصفح المنتجات' }))
      .first()
      .click();
    await expect(page).toHaveURL(/\/products/);
  });

  test('TC-17 the cart survives a page reload', async ({ page }) => {
    await addProductToCart(page);
    await page.reload();
    await expect(page.getByRole('button', { name: 'السلة', exact: true })).toContainText('1');
    expect(await cartTotalQuantity(page)).toBe(1);
  });

  test('TC-18 [BUG-03] quantity should be capped at the available stock', async ({ page }) => {
    // Known defect: the cart lets a shopper pick more units than the product has in stock
    // (product 64 has 5 in stock; the stepper happily reaches 9+). Tracked as BUG-03.
    test.fail();
    await openProduct(page);
    const stock = Number((await page.locator('body').innerText()).match(/(\d+) قطعة متاحة/)?.[1]);
    expect(stock).toBeGreaterThan(0);
    await addProductToCart(page);
    await page.goto('/cart');
    for (let i = 0; i < stock + 3; i++) {
      await page.locator(CART_PLUS).first().click();
      await page.waitForTimeout(200);
    }
    await page.waitForTimeout(800);
    const cart = await readCart(page);
    expect(cart[0].quantity).toBeLessThanOrEqual(stock);
  });
});
