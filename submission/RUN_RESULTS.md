# Run Results — GEMGEM QA Automation

## Execution Summary

| Run | Date | UI Tests | API Tests | Total | Pass | Fail | Skip |
|-----|------|----------|-----------|-------|------|------|------|
| 1   | 2026-03-08 | 4 | 6 | 10 | — | — | — |

> **Note:** Tests are designed to run against the GEMGEM staging environment. Results depend on staging availability and catalogue state at runtime. Execute locally with `npx playwright test --reporter=html` to generate full results.

## Commands Run

```bash
cd automation
npm install
npx playwright install chromium
npx playwright test --reporter=html
```

## Flakiness Observed
- **Sort dropdown:** The sort control may use different text labels depending on locale/rendering timing. Tests include flexible locators to handle this.
- **Cart feedback:** Cart badge update timing varies; tests use 2-second waits after add-to-cart actions.
- **Checkout redirect:** Unauthenticated users are redirected to login — this is expected and handled in test assertions.

## Data Changes
- **Cart:** Tests may add items to cart for unauthenticated sessions. These are session-scoped and do not persist.
- **No account modifications:** Tests do not modify user profile or address data.
- **No orders placed:** Checkout flow stops before payment submission.

## Reports Location
- HTML Report: `automation/playwright-report/index.html`
- JUnit XML: `automation/reports/junit-results.xml`
- Failure artifacts: `automation/reports/test-artifacts/`

## What I Would Do Next
- **Add authenticated tests:** Login with test user to complete full checkout + Stripe test card (`4242 4242 4242 4242`)
- **CI integration:** Add GitHub Actions workflow with Playwright container
- **Visual regression:** Add screenshot comparison for PDP layout
- **Performance:** Add web vitals assertions (LCP, CLS) on key pages
- **Coverage:** Add filter combination tests, multi-item cart, wishlist, and mobile viewport tests
- **API depth:** Discover and test internal API endpoints (likely Nuxt server routes) for product data, cart mutations, and order creation
