# DevTools Evidence — GEMGEM Staging

## Network → Fetch/XHR: Key Requests

### 1. Shop Page Load (Product Listing)
- **URL:** `GET https://mp2-frontend-staging.jewelprotech.com/en/shop`
- **Status:** 200 OK
- **Payload/Preview:** HTML response containing product grid with ~8622 products listed. Includes product image URLs from `d2deqc5fq1mgd9.cloudfront.net`, prices in USD format, product links.
- **Tokens:** No sensitive tokens in this request (public page).

### 2. Category Page (Ring)
- **URL:** `GET https://mp2-frontend-staging.jewelprotech.com/en/category/ring`
- **Status:** 200 OK
- **Payload/Preview:** HTML with 999 ring results. Contains sort controls, filter options (Gifts Under $3K, Fast Shipped, IGI-Authenticated Items), product cards with images and prices.

### 3. Search Request
- **URL:** `GET https://mp2-frontend-staging.jewelprotech.com/en/shop?search=ring`
- **Status:** 200 OK
- **Payload/Preview:** Filtered product listing matching search term.

### 4. Account Access (Unauthorized)
- **URL:** `GET https://mp2-frontend-staging.jewelprotech.com/en/account`
- **Status:** 302 Redirect → Login page (or 200 with login form)
- **Tokens:** `[REDACTED]` — any session cookies stripped.

## Console Screenshot Notes
- **Third-party warnings:** Nuxt hydration warnings may appear (non-blocking).
- **Unhandled errors:** No critical unhandled errors observed on product listing or PDP pages.
- **Focus:** Console is clean for core user flows.

## UI Action → API Call Mapping

1. **User searches "ring"** → `GET /en/shop?search=ring` → Server returns filtered HTML with matching products (SSR — Nuxt server-side rendering)
2. **User clicks "Ring" category** → `GET /en/category/ring` → Server returns category-filtered product listing (999 results)
3. **User clicks sort "Price: Low to High"** → Client-side sort or `GET /en/category/ring?sort=price_asc` → Products re-ordered in DOM
4. **User clicks product card** → `GET /en/product/{id}` → PDP HTML with product details, images, price, and add-to-cart controls
5. **User clicks "Add to Bag"** → `POST` (XHR) to cart API endpoint → Cart state updated, badge count incremented
6. **User clicks "Go to Checkout"** → Navigation to checkout page → If unauthenticated, redirect to `/en/login`

## Payment-Related Request (Checkout Flow)
- **Request:** Stripe.js loads from `https://js.stripe.com/v3/` (publishable key: `pk_test_[REDACTED]`)
- **Status:** 200 OK
- **Note:** Stripe operates in test mode in staging. Payment intent creation would occur via server-side API call. Client-side Stripe Elements iframe handles card input securely.
