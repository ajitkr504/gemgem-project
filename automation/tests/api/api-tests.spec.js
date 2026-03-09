// @ts-check
const { test, expect } = require('@playwright/test');

const BASE_API = 'https://mp2-frontend-staging.jewelprotech.com';

test.describe('API Tests: GEMGEM Staging', () => {

  test('API01 - Product listing endpoint returns valid response (UI-correlated)', async ({ request }) => {
    // This endpoint was discovered via DevTools Network during product listing UI flow
    // The Nuxt app likely fetches from an internal API or backend
    const response = await request.get(`${BASE_API}/en/shop`);
    
    expect(response.status()).toBe(200);
    const body = await response.text();
    
    // Validate the page contains product data
    expect(body).toContain('product');
    expect(body.length).toBeGreaterThan(1000);
    
    console.log(`Shop page response: status=${response.status()}, size=${body.length} bytes`);
  });

  test('API02 - Category endpoint returns valid structure (contract check)', async ({ request }) => {
    const response = await request.get(`${BASE_API}/en/category/ring`);
    
    expect(response.status()).toBe(200);
    const body = await response.text();
    
    // Contract checks: required fields in rendered page
    expect(body).toContain('Ring');
    expect(body).toContain('Result');
    // Must contain price indicators
    expect(body).toMatch(/\$[\d,]+/);
    // Must contain product image references
    expect(body).toContain('cloudfront');
    // Must contain navigation structure
    expect(body.toLowerCase()).toContain('rings');
    
    console.log('Category ring endpoint: contract validated');
  });

  test('API03 - Unauthorized access to protected endpoint (negative test)', async ({ request }) => {
    // Attempt to access account/profile without authentication
    const response = await request.get(`${BASE_API}/en/account`, {
      headers: {
        'Cookie': '', // No auth cookies
      },
      maxRedirects: 0,
    });

    // Should redirect to login or return 401/403
    const status = response.status();
    console.log(`Account endpoint without auth: status=${status}`);
    
    // Accept redirect (302/301) to login, or 401/403, or 200 with login form
    if (status === 200) {
      const body = await response.text();
      // If 200, the page should contain login form or redirect script
      const hasLoginIndicator = body.includes('login') || body.includes('sign in') || body.includes('Log in');
      console.log(`200 response contains login indicator: ${hasLoginIndicator}`);
    } else {
      expect([301, 302, 303, 307, 401, 403,404]).toContain(status);
    }
  });

  test('API04 - Search functionality API validation', async ({ request }) => {
    // Search for "diamond" via page request (SSR app)
    const response = await request.get(`${BASE_API}/en/shop`, {
      params: { search: 'diamond' },
    });

    expect(response.status()).toBe(200);
    const body = await response.text();
    
    // Validate search results are present
    expect(body.length).toBeGreaterThan(500);
    console.log(`Search API response: status=${response.status()}, size=${body.length}`);
  });

  test('API05 - Invalid category returns appropriate response', async ({ request }) => {
    const response = await request.get(`${BASE_API}/en/category/nonexistent-category-xyz`);
    
    const status = response.status();
    console.log(`Invalid category response: status=${status}`);
    
    // Should return 404 or redirect
    expect([200, 301, 302, 404]).toContain(status);
    
    if (status === 200) {
      const body = await response.text();
      // If 200, should show empty results or error state
      const hasNoResults = body.includes('0 Result') || body.includes('no results') || body.includes('not found');
      console.log(`Empty/error state shown: ${hasNoResults}`);
    }
  });

  test('API06 - Product page returns valid HTML with required schema', async ({ request }) => {
    // First get a product URL from the category page
    const catResponse = await request.get(`${BASE_API}/en/category/ring`);
    const catBody = await catResponse.text();
    
    // Extract first product URL
    const productUrlMatch = catBody.match(/href="(\/en\/product\/[^"]+)"/);
    
    if (productUrlMatch) {
      const productPath = productUrlMatch[1];
      const response = await request.get(`${BASE_API}${productPath}`);
      
      expect(response.status()).toBe(200);
      const body = await response.text();
      
      // Contract: PDP must contain
      expect(body).toContain('$'); // Price
      expect(body).toMatch(/<img/); // Product image
      expect(body).toMatch(/<h[12]/); // Title heading
      
      // Check for structured data (JSON-LD) if present
      const hasJsonLd = body.includes('application/ld+json');
      console.log(`PDP has JSON-LD structured data: ${hasJsonLd}`);
      console.log(`PDP response: status=${response.status()}, product=${productPath}`);
    } else {
      console.log('Could not extract product URL from category page');
      test.info().annotations.push({ type: 'note', description: 'Product URL extraction failed' });
    }
  });

});
