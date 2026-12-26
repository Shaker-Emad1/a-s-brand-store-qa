# Test cases — A.S Brand Store storefront

45 cases. **Automated** cases run in this repository's Playwright suite (`tests/`, the id in the
test title matches the id below). **Manual** cases need a human eye, live catalogue data, or a
step the suite must not perform (a real order, the admin panel).

Priority: **P1** = blocks a purchase or loses money · **P2** = breaks a main flow · **P3** = cosmetic / nice to have.

## Storefront

| ID | Title | Preconditions | Steps | Expected | Priority | Type / Status |
|---|---|---|---|---|---|---|
| TC-01 | Home page loads in Arabic RTL | Store reachable | 1. Open `/` | `html` has `dir="rtl"` and `lang="ar"`; title contains "A.S Brand Store"; best-sellers section visible | P1 | Automated — pass |
| TC-02 | Home shows category grid and product rows | — | 1. Open `/` 2. Scroll the page | "تسوق حسب الفئة" and "وصل حديثاً" render; product cards with add-to-cart controls appear | P2 | Automated — pass |
| TC-03 | Product listing renders cards, chips and a count | — | 1. Open `/products` | Heading "كل المنتجات"; "الكل" chip; more than 5 add-to-cart controls; a result count matching `N منتج` | P1 | Automated — pass |
| TC-04 | Search returns matching products | — | 1. Open `/products` 2. Type "سماعة" in search 3. Press Enter | URL gains `?q=`; header "نتائج البحث عن" appears; result count > 0; matching cards render | P1 | Automated — pass |
| TC-05 | Search with no matches shows an empty state | — | 1. Open `/products?q=zzzzqqq` | "0 منتج"; message "مفيش منتجات مطابقة لـ …"; button "عرض كل المنتجات"; no product cards | P2 | Automated — pass |
| TC-06 | Category chip filters the listing | — | 1. Open `/products` 2. Note count 3. Click "سماعات (16)" 4. Click "الكل" | Count drops to the category's size; clicking "الكل" restores the full catalogue count | P2 | Automated — pass |
| TC-07 | Product detail shows name, price, availability, buy actions | Product id 64 exists | 1. Open `/product/64` | H1 with the product name; price in `ج.م`; availability text; "أضف إلى السلة" and "شراء الآن" visible | P1 | Automated — pass |
| TC-08 | Unknown product id shows a friendly state | — | 1. Open `/product/99999999` | "المنتج غير موجود" and the store chrome stays usable | P3 | Automated — pass (see BUG-06 for the status code) |
| TC-09 | Product cards are real links | — | 1. Open `/products` 2. Count `a[href*="/product/"]` | Each card is an anchor so it can be opened in a new tab, crawled and focused by keyboard | P2 | Automated — **fails: BUG-02** |
| TC-10 | Adding a product updates the cart badge | — | 1. Open `/product/64` 2. Click "أضف إلى السلة" | Header cart button shows `1`; cart state holds one line of quantity 1 | P1 | Automated — pass |
| TC-11 | Cart shows correct subtotal and total | Cart holds 1 × 445 | 1. Open `/cart` | Subtotal 445; shipping 50; total 495; "ملخص الطلب" block present | P1 | Automated — pass |
| TC-12 | Free-shipping threshold | Cart holds 1 × 445 | 1. Open `/cart` 2. Raise quantity to 7 (3115 EGP) | At 445: shipping 50 and "باقي … ويبقى الشحن مجاني". Above 3000: shipping "مجاني", "مبروك!" and no 50 EGP line | P1 | Automated — pass |
| TC-13 | Quantity increase updates the subtotal | Cart holds 1 × 445 | 1. Open `/cart` 2. Click `+` | Quantity 2; subtotal 890 | P1 | Automated — pass |
| TC-14 | Quantity decrease updates the subtotal | Cart holds 2 × 445 | 1. Open `/cart` 2. Click `−` | Quantity 1; subtotal 445 | P1 | Automated — pass |
| TC-15 | Removing the only item empties the cart | Cart holds 1 line | 1. Open `/cart` 2. Click the trash control | Cart state empty; "سلة التسوق فارغة" shown | P1 | Automated — pass |
| TC-16 | Empty cart state and browse CTA | Cart empty | 1. Open `/cart` | "سلة التسوق فارغة", "لم تضف أي منتجات بعد", CTA "تصفح المنتجات" navigates to `/products` | P2 | Automated — pass |
| TC-17 | Cart survives a reload | Cart holds 1 line | 1. Open `/cart` 2. Reload the page | Badge still shows 1; the line is still there (localStorage) | P2 | Automated — pass |
| TC-18 | Quantity is capped at available stock | Product 64 has 5 in stock | 1. Add the product 2. On `/cart` click `+` eight times | Quantity stops at the available stock; a limit message explains why | P1 | Automated — **fails: BUG-03** |

## Checkout

| ID | Title | Preconditions | Steps | Expected | Priority | Type / Status |
|---|---|---|---|---|---|---|
| TC-19 | Empty cart cannot submit an order | Cart empty | 1. Open `/checkout` 2. Inspect "تأكيد الطلب" | The button is disabled and no order can be sent | P1 | Automated — pass |
| TC-20 | Empty-cart checkout shows no payable total | Cart empty | 1. Open `/checkout` | The shopper is sent back to the cart, or the summary shows 0 without a shipping fee | P2 | Automated — **fails: BUG-04** |
| TC-21 | Empty form does not send an order | Cart holds 1 line | 1. Open `/checkout` 2. Click "تأكيد الطلب" with all fields empty | No `POST /api/orders`; browser validation keeps the shopper on the form | P1 | Automated — pass |
| TC-22 | Non-numeric phone is rejected | Cart holds 1 line | 1. Open `/checkout` 2. Name "اختبار آلي", phone "abc", governorate and address filled 3. Click "تأكيد الطلب" | The form blocks submission and points at the phone field | P1 | Automated — **fails: BUG-01** |
| TC-23 | Valid form posts the documented payload | Cart holds 1 line | 1. Fill name/phone/governorate/address 2. Click "تأكيد الطلب" with the order request intercepted | One `POST /api/orders` with `customerName`, `customerPhone`, `governorate`, `addressDetails`, `items[{productId, quantity}]`; the request is aborted by the test so no order exists | P1 | Automated — pass |
| TC-24 | Checkout summary matches the cart | Cart holds 1 × 445 | 1. Open `/checkout` | Summary total 495 (445 + 50) and "الدفع عند الاستلام" is the payment method | P1 | Automated — pass |
| TC-25 | Governorate list is populated | Cart holds 1 line | 1. Open `/checkout` 2. Open the governorate select | At least 20 options plus the placeholder "اختر المحافظة" | P2 | Automated — pass |
| TC-26 | Real order creation (end to end) | Owner approval to spend/order | 1. Fill the form with real data 2. Submit | Order confirmation page with an order number; stock decremented; order visible in the admin panel | P1 | **Manual — out of scope** (would create a real order; see TEST-PLAN §2) |
| TC-27 | Order confirmation reachable by the customer | A real order exists | 1. Complete a real order | Confirmation screen shows the order reference and the COD amount | P2 | **Manual — out of scope** |
| TC-28 | WhatsApp order path | — | 1. On a product page click "اطلب عن طريق واتساب" | WhatsApp opens with a prefilled message naming the product | P3 | **Manual** (leaves the store) |

## Layout, RTL, accessibility

| ID | Title | Preconditions | Steps | Expected | Priority | Type / Status |
|---|---|---|---|---|---|---|
| TC-26 | Every page is Arabic RTL | — | 1. Visit `/`, `/products`, `/product/64`, `/cart`, `/checkout` | Each page has `dir="rtl"` and `lang="ar"` | P1 | Automated — pass |
| TC-27 | No horizontal overflow at 390/768/1366 px | — | 1. Set each width 2. Visit `/`, `/products`, `/cart` | `scrollWidth <= innerWidth` on every combination | P2 | Automated — pass |
| TC-28 | Images carry alt text | — | 1. Open `/products` 2. Inspect every `img` | Every image has a non-empty `alt` | P3 | Automated — pass |
| TC-29 | No console errors on main pages | — | 1. Visit the five main pages with the console recorded | Zero console errors and zero uncaught exceptions | P2 | Automated — pass |
| TC-30 | Cart quantity controls have accessible names | Cart holds 1 line | 1. Open `/cart` 2. Inspect the `+`, `−`, delete controls | Each control exposes an `aria-label` (the drawer versions do) | P2 | Automated — **fails: BUG-05** |
| TC-31 | Keyboard-only purchase path | — | 1. Open `/product/64` 2. Focus "أضف إلى السلة" 3. Press Enter | The control takes focus and the product is added | P2 | Automated — pass |
| TC-36 | Arabic numerals and currency direction | — | 1. Open `/cart` with 1 item | Prices render as `445 ج.م` in RTL order with no clipped or reversed glyphs | P3 | **Manual** |
| TC-37 | Text scaling to 200 % | — | 1. Set browser zoom to 200 % 2. Visit `/`, `/cart`, `/checkout` | Content reflows; no control is cut off or overlapping | P3 | **Manual** |
| TC-38 | Broken links and images sweep | — | 1. Visit the five main pages 2. Check every `a[href]` and `img` after a full scroll | No 404 responses, no image with `naturalWidth = 0` | P2 | **Manual — pass** (checked 26 Dec 2026; lazy-loaded images resolve after scroll) |

## Performance and routing

| ID | Title | Preconditions | Steps | Expected | Priority | Type / Status |
|---|---|---|---|---|---|---|
| TC-32 | Home page TTFB and DOMContentLoaded | — | 1. Load `/` with a cold cache | TTFB < 2500 ms; DOMContentLoaded < 6000 ms | P2 | Automated — pass |
| TC-33 | Home page request/transfer budget | — | 1. Load `/` 2. Read the resource timings | Fewer than 80 requests; under 4 MB transferred | P3 | Automated — pass |
| TC-34 | API health | — | 1. `GET /api/health` | HTTP 200, `status: "healthy"` | P1 | Automated — pass |
| TC-35 | Catalogue API shape | — | 1. `GET /api/products?page=1&pageSize=10` | 200; items with `name`, `price > 0`, `stock >= 0` | P1 | Automated — pass |
| TC-39 | Unknown route | — | 1. Open `/this-page-does-not-exist` | A 404 page that keeps the store chrome and a link back to the shop | P2 | **Manual — fails: BUG-07** (blank page, HTTP 200) |
| TC-40 | Unknown product status code | — | 1. Open `/product/99999999` 2. Check the HTTP status | 404 status so crawlers drop the URL | P3 | **Manual — fails: BUG-06** (HTTP 200) |

## Out of scope / needs owner access

| ID | Title | Preconditions | Steps | Expected | Priority | Type / Status |
|---|---|---|---|---|---|---|
| TC-41 | Real order creation (end to end) | Owner approval to spend money | 1. Fill the form with real data 2. Submit | Confirmation page with an order number; stock decremented; order visible in the admin panel | P1 | **Manual — out of scope** (would create a real order; see TEST-PLAN §2) |
| TC-42 | Order confirmation reachable by the customer | A real order exists | 1. Complete a real order | Confirmation screen shows the order reference and the COD amount | P2 | **Manual — out of scope** |
| TC-43 | WhatsApp order path | — | 1. On a product page click "اطلب عن طريق واتساب" | WhatsApp opens with a prefilled message naming the product | P3 | **Manual** (leaves the store) |
| TC-44 | Admin dashboard access control | Store owner credentials | 1. Open `/administrator` signed out | Redirected to the admin login; no admin data leaks to a guest | P1 | **Manual — out of scope** (no admin login in this project) |
| TC-45 | Order totals with a mixed cart | — | 1. Add two different products 2. Open `/cart` | Subtotal is the sum of both lines; shipping applies once; total = subtotal + shipping | P1 | **Manual** (needs two catalogue products with known prices) |
