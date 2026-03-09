# Test Cases — GEMGEM Staging

| ID | Title | Preconditions | Steps | Expected Result | Priority | Type |
|----|-------|--------------|-------|-----------------|----------|------|
| TC01 | Search returns results | Shop page loaded | 1. Enter "ring" in search 2. Click Search | ≥3 results displayed with product cards | P0 | Functional |
| TC02 | Sort by price low→high | Category page loaded | 1. Click "Sort By" 2. Select "Price: Low to High" | Products re-ordered; first item has lowest price | P1 | Functional |
| TC03 | PDP displays key elements | Product exists in catalogue | 1. Click first product card | PDP shows: image, price ($X,XXX), title heading, Add to Cart/Bag button | P0 | Functional |
| TC04 | Add product to cart | PDP loaded | 1. Click "Add to Bag/Cart" | Cart count increments; confirmation feedback shown | P0 | Functional |
| TC05 | Proceed to checkout | Item in cart | 1. Click "Go to Checkout" | Checkout page loads OR login redirect for unauthenticated user | P1 | Functional |
| TC06 | Stripe payment UI renders | Authenticated user at checkout | 1. Fill shipping info 2. Proceed to payment | Stripe payment iframe or card input visible | P1 | Functional |
| TC07 | Search with no results shows fallback | Shop page loaded | 1. Search "xyznonexistent999" | "0 Results" or empty state displayed gracefully | P1 | Negative |
| TC08 | Invalid quantity rejection | PDP loaded | 1. Set quantity to 0 2. Click Add to Cart | Error message shown or button disabled | P2 | Negative |
| TC09 | Category filter narrows results | Shop page loaded | 1. Click "Ring" category | Results filtered to rings; count updates; breadcrumb shows "Ring" | P1 | Functional |
| TC10 | Product image gallery loads on PDP | PDP loaded | 1. Observe image area 2. Click thumbnail if available | Main image loads; thumbnails clickable; no broken images | P2 | UX |
| TC11 | Cart badge updates on add | PDP loaded, cart empty | 1. Add item to cart | Header cart icon shows "/ 1" count | P1 | Functional |
| TC12 | Unauthenticated checkout redirects to login | Item in cart, user not logged in | 1. Click Checkout | Redirected to login page with return URL | P1 | Edge |
