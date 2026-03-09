# Test Strategy — GEMGEM Staging

## Scope & Assumptions
- **In scope:** Product discovery (search, filter, sort, PDP), cart operations, checkout flow up to Stripe test payment, API validation of key endpoints.
- **Out of scope:** Seller flows, admin panel, real payments, account profile modification.
- **Assumptions:** Staging environment is stable; Stripe is in test mode; test user can be registered freely; catalogue has ≥3 rings available.

## Top 3 Risks

| # | Risk | Coverage Strategy |
|---|------|-------------------|
| 1 | **Dynamic catalogue** — products change, causing flaky selectors | Deterministic selection: sort by price low→high, pick first item. Assert on stable properties (price format, image presence) not product names. |
| 2 | **Checkout requires auth** — unauthenticated users can't complete purchase | Tests handle login redirect gracefully; authenticated flow uses env-var credentials. |
| 3 | **Stripe integration failure** — payment iframe may not load in staging | Capture Stripe network requests as evidence; validate payment UI elements; stop safely at payment step. |

## Determinism Strategy
- **Selection rule:** Sort category by "Price: Low → High", select first visible product.
- **Fallback search terms:** `ring` → `diamond` → `gold` (try sequentially until ≥3 results).
- **Cleanup:** Tests do not rely on prior cart state; each test navigates fresh.
- **Stable assertions:** Assert on price format (`$X,XXX`), image presence, heading existence — never hardcoded product names.

## Smoke vs Regression
- **Smoke (P0):** Homepage loads, search returns results, PDP displays price+image, add-to-cart button exists.
- **Regression (P1-P2):** Sort order validation, filter combinations, checkout flow completion, Stripe UI rendering, edge cases (empty search, invalid quantity).
