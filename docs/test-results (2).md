# Test run — 26 December 2026

Command: `npx playwright test --workers=5 --retries=0 --reporter=line`
Environment: Node 22, Playwright 1.66, Chromium headless, Linux container, viewport 1366x900, locale ar-EG.

```

Running 35 tests using 5 workers

...
  35 passed (1.3m)
```

## Suite breakdown

| Spec | Tests | Covers |
|---|---|---|
| `01-storefront.spec.ts` | 9 | home, listing, search, product detail, unknown product |
| `02-cart.spec.ts` | 9 | add, totals, shipping rule, quantity, remove, persistence |
| `03-checkout.spec.ts` | 7 | required fields, phone validation, order payload, totals |
| `04-layout-a11y.spec.ts` | 6 | RTL, responsive, alt text, console, accessible names, keyboard |
| `05-performance.spec.ts` | 4 | TTFB, DOMContentLoaded, request budget, API health |

Five of the 35 are `test.fail()` cases that assert a filed defect (BUG-01 … BUG-05). They report as passed while the defect exists.

## Expected failures (known defects)

| Test | Defect |
|---|---|
| `TC-09 [BUG-02]` | product cards are not links |
| `TC-18 [BUG-03]` | quantity not capped at stock |
| `TC-20 [BUG-04]` | empty-cart checkout shows 50 EGP |
| `TC-22 [BUG-01]` | non-numeric phone accepted |
| `TC-30 [BUG-05]` | cart icon buttons unnamed |
