# Bugs & Findings — GEMGEM Staging

## Finding 1: Persistent "Processing" Overlay in DOM

**Title:** "Processing your purchase, Please wait..." text always present in DOM  
**Severity:** Low  
**Priority:** P2  
**Environment:** Chromium / macOS / `https://mp2-frontend-staging.jewelprotech.com/en/`

**Steps to Reproduce:**
1. Navigate to any page on the site
2. Open DevTools → Elements
3. Search for "Processing your purchase"

**Expected:** The processing overlay text should only be in the DOM when a purchase is actively being processed, or hidden with `aria-hidden="true"` and `display: none`.

**Actual:** The text "Processing your purchase, Please wait..." is always present in the page DOM regardless of page state. It appears in the rendered HTML source on every page.

**Evidence:** Visible in page source and markdown scrape of homepage — line 1 of every page fetch.

**Impact/Risk:** Accessibility concern — screen readers may announce this text. Could confuse automated testing tools. Recommend conditionally rendering or properly hiding with ARIA attributes.

---

## Finding 2: Testability Gap — No `data-testid` Attributes on Key Interactive Elements

**Title:** Missing `data-testid` attributes on product cards, cart buttons, and filters  
**Severity:** Medium (testability gap)  
**Priority:** P1  
**Environment:** Chromium / macOS / `https://mp2-frontend-staging.jewelprotech.com/en/shop`

**Steps to Reproduce:**
1. Navigate to shop/category page
2. Inspect product cards, "Add to Cart" button, sort dropdown, filter buttons
3. Check for `data-testid` or `data-test` attributes

**Expected:** Key interactive elements should have stable `data-testid` attributes for reliable test automation.

**Actual:** No `data-testid` attributes found on product cards, cart buttons, search input, sort controls, or filter elements. Tests must rely on text content, CSS classes, or href patterns which are more brittle.

**Evidence:** DOM inspection shows elements identified by dynamic class names (Nuxt/Vue generated) without semantic test identifiers.

**Impact/Risk:** Automation fragility — CSS class changes in deployments will break selectors. Recommend adding `data-testid` to: product cards, add-to-cart buttons, search input, sort dropdown, cart icon, checkout button.
