# A.S Brand Store — QA portfolio

Quality assurance work on a **live Arabic (RTL) e-commerce storefront**: a written test plan, 45
documented test cases, a working Playwright suite in TypeScript, and seven defects reproduced and
filed as issues in this repository.

| | |
|---|---|
| **Application under test** | [A.S Brand Store](https://a-s-brand-store-2vit.vercel.app) — watches and phone accessories, 144 products, cash-on-delivery checkout |
| **Built by** | Shaker Emad (the store is my own project, so I could test it end to end without a client's staging environment) |
| **Defects filed** | [7 issues](https://github.com/Shaker-Emad1/a-s-brand-store-qa/issues) — 2 high, 2 medium, 3 low |
| **Automated tests** | 35 Playwright tests, 35 green (30 pass + 5 that assert a known defect and are marked `test.fail()`) |
| **Manual test cases** | 45 documented, 35 automated, 10 manual or explicitly out of scope |
| **Last full run** | 26 December 2026 — `35 passed (1.3m)` |

## What is in here

```
.
├── TEST-PLAN.md              scope, approach, environments, risks, out-of-scope decisions
├── test-cases/
│   └── test-cases.md         45 test cases: id, steps, expected, priority, automated/manual
├── tests/
│   ├── helpers.ts            shared helpers, fixtures and the order-request safety block
│   ├── 01-storefront.spec.ts home, listing, search, product detail
│   ├── 02-cart.spec.ts       add, quantity, totals, shipping rule, remove, persistence
│   ├── 03-checkout.spec.ts   validation, order payload, totals
│   ├── 04-layout-a11y.spec.ts RTL, responsive, alt text, console health, accessible names
│   └── 05-performance.spec.ts TTFB, request budget, API health
├── docs/
│   ├── test-results.md       the last full run, with the real console output
│   └── bugs/                 screenshot evidence for every filed defect
├── playwright.config.ts
└── package.json
```

## How to run

```bash
npm install
npx playwright install chromium
npm test              # the whole suite, against the live store
npx playwright show-report
```

Node 18+ and Chromium. No account, no API key, no fixtures to seed: the store is public and the
cart is client-side.

## Results

```
Running 35 tests using 5 workers
...
  35 passed (1.3m)
```

The five `test.fail()` tests are the ones that assert a known defect (BUG-01, BUG-02, BUG-03,
BUG-04, BUG-05). They are green *because* the defect is still there, and they turn red the day it
is fixed, which is the reminder to flip the assertion and close the issue.

## Defects found

| # | Severity | Defect | Test |
|---|---|---|---|
| [BUG-01](https://github.com/Shaker-Emad1/a-s-brand-store-qa/issues/1) | High | Checkout accepts a non-numeric phone number (`abc`) and submits the order | `TC-22` |
| [BUG-02](https://github.com/Shaker-Emad1/a-s-brand-store-qa/issues/2) | Medium | Product cards are `<div>`s, not links: no new tab, no crawlable URL, no keyboard access | `TC-09` |
| [BUG-03](https://github.com/Shaker-Emad1/a-s-brand-store-qa/issues/3) | High | Cart quantity is not capped at stock (5 in stock, 10 ordered) | `TC-18` |
| [BUG-04](https://github.com/Shaker-Emad1/a-s-brand-store-qa/issues/4) | Low | Empty-cart checkout shows a 50 EGP payable total | `TC-20` |
| [BUG-05](https://github.com/Shaker-Emad1/a-s-brand-store-qa/issues/5) | Low | Cart `+` / `−` / delete buttons have no accessible name | `TC-30` |
| [BUG-06](https://github.com/Shaker-Emad1/a-s-brand-store-qa/issues/6) | Low | Unknown product returns HTTP 200 (soft 404) | `TC-08` |
| [BUG-07](https://github.com/Shaker-Emad1/a-s-brand-store-qa/issues/7) | Medium | Unknown route renders a blank page with HTTP 200 | `TC-39` |

Every report carries steps to reproduce, expected vs actual, the captured request body or a
screenshot, and a suggested fix.

## How the suite stays safe on a live shop

This runs against a real store with real customers, so:

- **No order is ever created.** `blockOrderRequests()` in `tests/helpers.ts` intercepts every
  request to `**/api/orders` and aborts it. Checkout tests assert on the *captured* payload, which
  proves the form is wired correctly while nothing reaches the database.
- **No admin access, no data changes.** The admin panel is out of scope; nothing in the suite
  writes to the store.
- **Human-paced traffic.** 2–5 parallel workers, a single shopper's worth of requests, no load
  loops. Cart operations are local (`localStorage`), so they never touch the API.

## Notes on approach

- Exploration came first: every screen was exercised by hand before a test was written, so the
  suite encodes how the store actually behaves, not how it is assumed to behave.
- Assertions compare against the page's own numbers (price × quantity, the live shipping rule)
  rather than hard-coded catalogue values, so the suite survives price and stock changes.
- Where a defect blocks a flow, the case is documented and automated with `test.fail()` instead of
  being silently skipped — the gap stays visible.
- Out-of-scope areas are listed with the reason in [TEST-PLAN.md](TEST-PLAN.md) §2 (real order
  placement, admin panel, payment gateway, load testing, cross-browser matrix).
