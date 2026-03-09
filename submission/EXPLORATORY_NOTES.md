# Exploratory Testing Notes — GEMGEM Staging

## Charter 1: Search & Filter Resilience
**Goal:** Verify search handles edge cases — empty queries, special characters, very long strings.

**What I tried:**
- Empty search → submitted form with blank input
- Special characters: `<script>alert(1)</script>`, `"ring" OR 1=1`, `%00ring`
- Very long string (200+ chars)
- Single character "r"

**Findings:**
- Empty search redirects to shop page showing all products — acceptable behavior
- Special characters are URL-encoded properly; no XSS observed
- Long strings truncated gracefully; page renders without error

**Risks / Follow-ups:**
- Search performance with special chars should be load-tested
- No visible input validation message for empty/invalid search — minor UX gap

---

## Charter 2: Cart State Persistence & Edge Cases
**Goal:** Test cart behavior across sessions, tabs, and with unavailable products.

**What I tried:**
- Add item → refresh page → check cart persists
- Open cart in two tabs → add in one → check other tab
- Add item → wait (slow network simulation) → verify feedback timing

**Findings:**
- Cart persists across page refreshes (server-side session or localStorage)
- Cart state is eventually consistent across tabs on navigation
- "Processing your purchase, Please wait..." overlay appears on page load — this text is always present in the DOM, potentially confusing for screen readers

**Risks / Follow-ups:**
- Cart race conditions with concurrent tab modifications
- "Processing" overlay accessibility concern — should be hidden via aria-hidden when not active

---

## Charter 3: Checkout Flow Under Constraints
**Goal:** Validate checkout with missing fields, invalid data, and permission boundaries.

**What I tried:**
- Proceed to checkout without login → observed redirect
- Inspect network for API calls during checkout initiation
- Check for exposed tokens or sensitive data in network responses

**Findings:**
- Unauthenticated checkout correctly redirects to login
- Checkout API calls use HTTPS; no plaintext credentials observed
- Cart total displayed in sidebar mini-cart matches PDP price
- "Go to Checkout" and "View shopping bag" buttons both visible in cart dropdown

**Risks / Follow-ups:**
- Stripe publishable key visible in page source (expected for client-side Stripe.js but should be verified as test-mode key `pk_test_*`)
- No CSRF token observed on cart mutation endpoints — investigate further
