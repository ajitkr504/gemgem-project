# GEMGEM QA Automation — How to Run

## Prerequisites
- **Node.js** ≥ 18.x
- **npm** ≥ 9.x

## Install

```bash
cd automation
npm install
npx playwright install chromium
```

## Environment Variables

Copy `.env.example` to `.env` and fill in test user credentials:

```bash
cp .env.example .env
```

Required variables:
- `TEST_USER_EMAIL` — registered test user email
- `TEST_USER_PASSWORD` — test user password
- `BASE_URL` — defaults to `https://mp2-frontend-staging.jewelprotech.com/en`

## Run UI Tests

```bash
cd automation
npx playwright test tests/ui/ --reporter=html
```

## Run API Tests

```bash
cd automation
npx playwright test tests/api/ --reporter=html
```

## Run All Tests

```bash
cd automation
npx playwright test --reporter=html
```

## View Report

```bash
npx playwright show-report
```

## Notes on Determinism & Cleanup
- **Selection strategy:** Sort by "Price: Low → High" before selecting products; pick first visible item.
- **Search fallback:** Uses terms `ring` → `diamond` → `gold` sequentially until ≥3 results found.
- **Cart cleanup:** Tests navigate fresh on each run; no reliance on prior cart state.
- **Stable assertions:** Tests assert on price format, image presence, and heading existence — never hardcoded product names.

## Reports & Artifacts
- **HTML Report:** `automation/playwright-report/`
- **JUnit XML:** `automation/reports/junit-results.xml`
- **Screenshots/Videos/Traces:** `automation/reports/test-artifacts/` (generated on failure)
