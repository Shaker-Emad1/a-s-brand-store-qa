# Defect evidence

Screenshots and captured traffic for the seven issues filed against the live storefront
(26 December 2026). Each file is referenced from its issue.

| File | Shows | Issue |
|---|---|---|
| `checkout-invalid-phone-filled.png` | Checkout form filled with phone `abc`, about to be submitted | [BUG-01](../../issues/1) |
| `checkout-invalid-phone-result.png` | The same page after submit — the form accepted `abc` and posted the order | [BUG-01](../../issues/1) |
| `products-no-links.png` | `/products` with 12 product cards and zero product links in the DOM | [BUG-02](../../issues/2) |
| `cart-qty-above-stock.png` | Cart holding 9 units of a product with 5 in stock | [BUG-03](../../issues/3) |
| `checkout-empty-cart.png` | Empty-cart checkout showing `الإجمالي 50 ج.م` | [BUG-04](../../issues/4) |
| `unknown-product-soft-404.png` | `/product/99999999` → "المنتج غير موجود" served with HTTP 200 | [BUG-06](../../issues/6) |
| `unknown-route-blank.png` | `/this-page-does-not-exist` → blank white page, HTTP 200 | [BUG-07](../../issues/7) |

BUG-05 (unnamed cart controls) is documented from the DOM in its issue; the screenshot above
(`cart-qty-above-stock.png`) shows the same page, where the `+`, `−` and trash controls render as
bare icons.
