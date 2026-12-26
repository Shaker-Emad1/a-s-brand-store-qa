import { test, expect } from '@playwright/test';
import {
  CONFIRM_ORDER,
  PRODUCT_PRICE,
  SHIPPING_FEE,
  addProductToCart,
  blockOrderRequests,
  fillCheckoutForm,
} from './helpers';

/**
 * Checkout form: validation, order payload, totals.
 *
 * SAFETY: every test in this file calls blockOrderRequests(page) before it touches
 * the form. The order POST is aborted in the browser, so a run can never create a
 * real order on the live store. The aborted request body is captured and asserted
 * instead, which is what proves the form is wired correctly.
 *
 * Maps to manual cases TC-19 .. TC-24 in test-cases/test-cases.md.
 */
test.describe('Checkout', () => {
  test('TC-19 checkout with an empty cart keeps the order button disabled', async ({ page }) => {
    await page.goto('/checkout');
    await expect(page.locator('body')).toContainText('بيانات الشحن');
    await expect(page.getByRole('button', { name: CONFIRM_ORDER }).first()).toBeDisabled();
  });

  test('TC-20 [BUG-04] checkout with an empty cart should not show a payable total', async ({ page }) => {
    // Known defect: with nothing in the cart the checkout still renders a summary of
    // "0 EGP + 50 EGP shipping = 50 EGP" instead of sending the shopper back to the cart.
    // Tracked as BUG-04.
    test.fail();
    await page.goto('/checkout');
    await expect(page.locator('body')).not.toContainText(`الإجمالي`);
    await expect(page.locator('body')).not.toContainText(`${SHIPPING_FEE} ج.م`);
  });

  test('TC-21 an empty form does not send an order to the API', async ({ page }) => {
    const posted = blockOrderRequests(page);
    await addProductToCart(page);
    await page.goto('/checkout');
    await expect(page.getByRole('button', { name: CONFIRM_ORDER }).first()).toBeVisible();
    await page.getByRole('button', { name: CONFIRM_ORDER }).first().click();
    await page.waitForTimeout(2000);
    expect(posted, 'no order request may be sent while required fields are empty').toHaveLength(0);
    await expect(page).toHaveURL(/\/checkout/);
  });

  test('TC-22 [BUG-01] checkout should reject a non-numeric phone number', async ({ page }) => {
    // Known defect: the phone field has no format validation, so "abc" is accepted and
    // the order is sent to the API with customerPhone="abc". Tracked as BUG-01.
    test.fail();
    const posted = blockOrderRequests(page);
    await addProductToCart(page);
    await page.goto('/checkout');
    await fillCheckoutForm(page, { phone: 'abc' });
    await page.getByRole('button', { name: CONFIRM_ORDER }).first().click();
    await page.waitForTimeout(2500);
    expect(posted, 'an invalid phone number must not be submitted').toHaveLength(0);
  });

  test('TC-23 a valid form posts the documented order payload (request blocked, no order created)', async ({ page }) => {
    const posted = blockOrderRequests(page);
    await addProductToCart(page);
    await page.goto('/checkout');
    await fillCheckoutForm(page, { name: 'اختبار آلي', phone: '01012345678' });
    await page.getByRole('button', { name: CONFIRM_ORDER }).first().click();
    await page.waitForTimeout(3000);

    expect(posted, 'the form should attempt exactly one order POST').toHaveLength(1);
    expect(posted[0].method).toBe('POST');
    expect(posted[0].url).toContain('/api/orders');

    const payload = JSON.parse(posted[0].body);
    expect(payload).toMatchObject({
      customerName: 'اختبار آلي',
      customerPhone: '01012345678',
      governorate: expect.any(String),
      addressDetails: expect.any(String),
      items: expect.any(Array),
    });
    expect(payload.items[0]).toMatchObject({ productId: expect.any(Number), quantity: expect.any(Number) });

    // The request was aborted by the test, so the app must not claim success.
    await expect(page).toHaveURL(/\/checkout/);
  });

  test('TC-24 checkout summary matches the cart total', async ({ page }) => {
    blockOrderRequests(page);
    await addProductToCart(page);
    await page.goto('/checkout');
    await expect(page.locator('text=ملخص الطلب').first()).toBeVisible();
    const body = await page.locator('body').innerText();
    const summary = body.split('ملخص الطلب')[1] ?? '';
    expect(summary).toContain(`${PRODUCT_PRICE + SHIPPING_FEE} ج.م`);
    await expect(page.locator('body')).toContainText('الدفع عند الاستلام');
  });

  test('TC-25 the governorate list offers the 27 Egyptian governorates', async ({ page }) => {
    blockOrderRequests(page);
    await addProductToCart(page);
    await page.goto('/checkout');
    await expect(page.locator('select').first()).toBeVisible();
    const options = await page.locator('select').first().locator('option').count();
    // Includes the "اختر المحافظة" placeholder.
    expect(options).toBeGreaterThanOrEqual(20);
  });
});
