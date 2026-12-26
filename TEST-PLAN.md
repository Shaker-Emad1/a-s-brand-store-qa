# Test plan — A.S Brand Store storefront

| | |
|---|---|
| **Application under test** | A.S Brand Store storefront — https://a-s-brand-store-2vit.vercel.app |
| **Version tested** | Production build as served on 26 December 2026 (`/assets/index-CtQZ85fu.js`) |
| **API** | https://asbrandstore-api.hostless.app/api |
| **Type of testing** | Black-box functional, UI, RTL/responsive, accessibility, light performance |
| **Prepared by** | Shaker Emad |
| **Status** | Executed — results in [README.md](README.md) and `docs/test-results.md` |

## 1. Objective

Verify that a shopper can browse the catalogue, search, inspect a product, manage a cart and
fill the checkout form correctly on a live Arabic (RTL) e-commerce storefront, and record every
defect found with reproducible evidence.

## 2. Scope

### In scope

- Home page: hero, category grid, best-sellers and new-arrivals rows.
- Product listing (`/products`): result count, category chips, sort control, card rendering.
- Search: matching query, non-matching query, query reflected in the URL.
- Product detail (`/product/:id`): name, price, availability, quantity, buy actions, related items.
- Cart: add, quantity +/-, remove, subtotal, shipping rule, total, empty state, persistence.
- Checkout (`/checkout`): field validation, governorate list, order summary, order payload.
- Layout: RTL direction, responsive behaviour at 390 / 768 / 1366 px.
- Accessibility basics: alt text, accessible names on icon buttons, keyboard reachability.
- Performance: TTFB, DOMContentLoaded, request count, transfer size.
- API health and catalogue response shape.

### Out of scope (and why)

| Area | Why it is out of scope |
|---|---|
| **Placing a real order** | Every checkout test aborts the `POST /api/orders` request in the browser (`blockOrderRequests`). The suite proves the form is wired correctly without creating an order on the live store. |
| Admin dashboard (`/administrator`) | Requires the store owner's credentials and would change live data. |
| Payment gateway | The store only offers cash on delivery; there is no online payment step to test. |
| Stock decrement after an order | Cannot be observed without creating an order. |
| WhatsApp order path ("اطلب عن طريق واتساب") | Leaves the store into a third-party app; out of the browser-testable surface. |
| Load / stress testing | Would degrade a live store that real customers use. Volume is deliberately kept to a single shopper's traffic. |
| Account registration / login for shoppers | The storefront has no shopper accounts (guest checkout only). |
| Email / SMS delivery of order confirmations | Requires a real order and access to the mailboxes. |
| Cross-browser matrix | Chromium only in this pass; see §7. |

## 3. Test approach

1. **Exploratory pass first.** Every screen was explored by hand (and with throw-away Playwright
   probes) before writing a single test, so the test suite encodes observed behaviour rather than
   assumed behaviour.
2. **Risk-based prioritisation.** Revenue-affecting paths (cart maths, shipping rule, checkout
   validation) are covered first; cosmetic issues last.
3. **Automate the stable, document the rest.** Behaviour that depends on live catalogue data or
   needs human judgement is written as a manual case in [test-cases/test-cases.md](test-cases/test-cases.md).
4. **Known defects are codified.** A reproduced bug gets a Playwright test marked `test.fail()`
   with the bug id in its title, so the suite stays green while the defect stays visible, and
   turns red the day somebody fixes it without updating the test.
5. **Evidence for every defect.** Each bug report carries steps, expected vs actual, and a
   screenshot or a captured request body in `docs/bugs/`.

## 4. Environments

| | |
|---|---|
| Storefront | Vercel production deployment |
| API | Hostless (ASP.NET), `GET /api/health` → `{"status":"healthy"}` |
| Test machine | Linux container, Node 22, Playwright 1.66, Chromium headless |
| Viewports | 1366×900 (desktop), 768×844 (tablet), 390×844 (mobile) |
| Locale / timezone | `ar-EG`, `Africa/Cairo` |
| Test data | Live catalogue (144 products at the time of writing). Cart state is client-side only (`localStorage.cart`), so every test starts from an empty cart in a fresh browser context. |

## 5. Entry and exit criteria

**Entry:** the storefront loads and the catalogue API returns products.

**Exit:** every planned case executed; every failure triaged as a filed defect, an environment
issue, or an expected failure; the suite runs green except for the documented `test.fail()` cases.

## 6. Risks and mitigations

| Risk | Mitigation |
|---|---|
| A test run could create a real order | All order requests are intercepted and aborted; no test fills a payment step or presses submit without the route block in place. |
| Live data changes break assertions (prices, stock, counts) | Assertions compare against the live page's own numbers (price × quantity, threshold logic) rather than hard-coded catalogue values; only the cart fixture product id is fixed, with a price constant used to cross-check maths. |
| Test traffic looks like an attack | Sequential, human-paced interactions; 2 parallel workers; no load loops; cart operations are local-only. |
| Third-party CDN slowness makes tests flaky | Explicit waits on visible elements, `expect.poll` for async counts, one retry locally / two in CI. |
| Soft 404s and SPA routing hide real failures | HTTP status is asserted where it matters (health, catalogue API) and soft-404 behaviour is recorded as a defect rather than ignored. |

## 7. What a second pass would add

- Firefox and WebKit projects (the config already isolates the browser project).
- Visual regression baselines for the home page and product card at three widths.
- An axe-core accessibility scan wired into the layout spec.
- A CI workflow that runs the suite nightly against production and publishes the HTML report.
