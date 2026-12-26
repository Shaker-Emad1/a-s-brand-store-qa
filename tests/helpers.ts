import { expect, type Page } from '@playwright/test';

/** Live storefront under test. */
export const BASE_URL = 'https://a-s-brand-store-2vit.vercel.app';
/** Store API (used only for a health check and catalogue sanity). */
export const API_URL = 'https://asbrandstore-api.hostless.app/api';

/**
 * Product used by the cart and checkout specs.
 * It is a real, in-stock product (CMF wireless earbuds, 445 EGP) that the
 * storefront has carried for the whole duration of this project.
 */
export const PRODUCT_ID = 64;
export const PRODUCT_PRICE = 445;
export const SHIPPING_FEE = 50;
export const FREE_SHIPPING_OVER = 3000;

export const ADD_TO_CART = 'أضف إلى السلة';
/** Same control as a selector: the button's accessible name carries extra whitespace from its icon. */
export const ADD_TO_CART_BTN = 'button:has-text("أضف إلى السلة")';
export const CONFIRM_ORDER = 'تأكيد الطلب';

/** Open a product page and wait until its buy box is interactive. */
export async function openProduct(page: Page, productId: number = PRODUCT_ID): Promise<void> {
  await page.goto(`/product/${productId}`);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator(ADD_TO_CART_BTN).first()).toBeVisible();
}

/** Add the product to the cart `times` times, starting from the product page. */
export async function addProductToCart(page: Page, times = 1): Promise<void> {
  await openProduct(page);
  const add = page.locator(ADD_TO_CART_BTN).first();
  for (let i = 0; i < times; i++) {
    await add.click();
    await page.waitForTimeout(400);
  }
}

/** The cart is client-side only (localStorage key `cart`). */
export async function readCart(page: Page): Promise<Array<{ productId: number; quantity: number }>> {
  return page.evaluate(() =>
    JSON.parse(localStorage.getItem('cart') || '[]').map((item: any) => ({
      productId: item.product?.id,
      quantity: item.quantity,
    })),
  );
}

export async function cartTotalQuantity(page: Page): Promise<number> {
  const cart = await readCart(page);
  return cart.reduce((sum, item) => sum + item.quantity, 0);
}

/** Text of the order-summary block on /cart. */
export async function cartSummaryText(page: Page): Promise<string> {
  await page.goto('/cart');
  const summary = page.locator('text=ملخص الطلب').first();
  await expect(summary).toBeVisible();
  return (await page.locator('body').innerText()).split('ملخص الطلب')[1]?.split('إتمام الطلب')[0] ?? '';
}

/**
 * SAFETY NET: every checkout test calls this before touching the checkout form.
 *
 * It aborts any request to the order API and records what the app *would* have sent,
 * so a test can prove the form wiring without creating an order on the live store.
 */
export function blockOrderRequests(page: Page): Array<{ method: string; url: string; body: string }> {
  const captured: Array<{ method: string; url: string; body: string }> = [];
  page.route('**/api/orders**', async (route) => {
    const request = route.request();
    captured.push({ method: request.method(), url: request.url(), body: request.postData() ?? '' });
    await route.abort();
  });
  return captured;
}

/** Fill the checkout form. Order submission is NOT performed here. */
export async function fillCheckoutForm(
  page: Page,
  values: { name?: string; phone?: string; address?: string; governorateIndex?: number } = {},
): Promise<void> {
  const { name = 'اختبار آلي', phone = '01012345678', address = 'شارع الاختبار 1', governorateIndex = 1 } = values;
  await page.locator('input[placeholder="محمد أحمد"]').fill(name);
  await page.locator('input[type="tel"]').fill(phone);
  await page.locator('select').first().selectOption({ index: governorateIndex });
  await page.locator('input[placeholder="الشارع، الحي، رقم المبنى"]').fill(address);
}

/** Cart page quantity stepper buttons are icon-only (see BUG-05). */
export const CART_PLUS = 'button:has(svg.lucide-plus)';
export const CART_MINUS = 'button:has(svg.lucide-minus)';
export const CART_REMOVE = 'button:has(svg.lucide-trash2)';
