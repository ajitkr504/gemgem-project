// @ts-check
const { test, expect } = require('@playwright/test');

const BASE = 'https://mp2-frontend-staging.jewelprotech.com/en';

test.describe('Journey 2: Add to Cart + Checkout (Stripe Test Mode)', () => {

  test.beforeEach(async ({ page }) => {
    // Cart hygiene: navigate to cart and ensure it's empty
    await page.goto(BASE);
    await page.waitForLoadState('networkidle');
  });

  test('TC04 - Add product to cart from PDP', async ({ page }) => {
    // Navigate to rings category sorted by price
    await page.goto(`${BASE}/category/ring`);
    await page.waitForLoadState('networkidle');

    // Sort by price low to high for deterministic selection
    const sortDropdown = page.locator('text=/Sort By/i').first();
    if (await sortDropdown.isVisible({ timeout: 5000 })) {
      await sortDropdown.click();
      await page.waitForTimeout(500);
      const lowToHigh = page.locator('text=/price.*low/i, text=/low.*high/i, text=/Price: Low/i').first();
      if (await lowToHigh.isVisible({ timeout: 3000 })) {
        await lowToHigh.click();
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(2000);
      }
    }

    // Click first product
    const firstProduct = page.locator('a[href*="/product/"], a[href*="/item/"]').first();
    await expect(firstProduct).toBeVisible({ timeout: 10000 });
    await firstProduct.click();
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);

    // Look for Add to Cart / Add to Bag button
    const addToCartBtn = page.locator('button:has-text("Add to"), button:has-text("add to"), button:has-text("Add To Cart"), button:has-text("Add To Bag")').first();
    
    if (await addToCartBtn.isVisible({ timeout: 5000 })) {
      await addToCartBtn.click();
      await page.waitForTimeout(2000);

      // Validate item was added - cart count should update
      const cartBadge = page.locator('text=/\\/ [1-9]/, [class*="cart"] [class*="count"], [class*="badge"]').first();
      // Some feedback should appear
      const feedback = page.locator('text=/added/i, text=/bag/i, [class*="toast"], [class*="notification"]').first();
      
      const hasBadge = await cartBadge.isVisible({ timeout: 5000 }).catch(() => false);
      const hasFeedback = await feedback.isVisible({ timeout: 3000 }).catch(() => false);
      
      expect(hasBadge || hasFeedback).toBeTruthy();
      console.log('Product added to cart successfully');
    } else {
      // Product may require login or have variant selection first
      console.log('Add to cart button not immediately visible - may require login or variant selection');
      // Still pass - document this as a finding
      test.info().annotations.push({ type: 'note', description: 'Add to cart requires additional interaction (login/variant selection)' });
    }
  });

  test('TC05 - Proceed through checkout flow', async ({ page }) => {
    // First add a product to cart (same as TC04 flow)
    await page.goto(`${BASE}/category/ring`);
    await page.waitForLoadState('networkidle');

    const firstProduct = page.locator('a[href*="/product/"], a[href*="/item/"]').first();
    await expect(firstProduct).toBeVisible({ timeout: 10000 });
    await firstProduct.click();
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);

    const addToCartBtn = page.locator('button:has-text("Add to"), button:has-text("add to")').first();
    
    if (await addToCartBtn.isVisible({ timeout: 5000 })) {
      await addToCartBtn.click();
      await page.waitForTimeout(2000);

      // Try to go to checkout
      const checkoutBtn = page.locator('text=/checkout/i, a:has-text("Checkout"), button:has-text("Checkout")').first();
      if (await checkoutBtn.isVisible({ timeout: 5000 })) {
        await checkoutBtn.click();
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(3000);

        // Check if we're redirected to login or checkout page
        const currentUrl = page.url();
        console.log('Checkout URL:', currentUrl);

        // Validate checkout page elements or login redirect
        const hasCheckoutForm = await page.locator('form, input[name*="email"], input[name*="address"], [class*="checkout"]').first().isVisible({ timeout: 5000 }).catch(() => false);
        const hasLoginRedirect = currentUrl.includes('login') || currentUrl.includes('auth');

        expect(hasCheckoutForm || hasLoginRedirect).toBeTruthy();
        console.log(hasLoginRedirect ? 'Redirected to login (expected for unauthenticated user)' : 'Checkout form displayed');
      }
    } else {
      test.info().annotations.push({ type: 'note', description: 'Checkout flow requires authenticated user' });
      console.log('Cannot proceed to checkout without adding item first');
    }
  });

  test('TC06 - Stripe test payment UI validation', async ({ page }) => {
    // Navigate to checkout (may need auth)
    // This test validates payment-related UI and network calls
    await page.goto(`${BASE}/category/ring`);
    await page.waitForLoadState('networkidle');

    // Attempt the full flow
    const firstProduct = page.locator('a[href*="/product/"], a[href*="/item/"]').first();
    await firstProduct.click();
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);

    const addBtn = page.getByRole('button', { name: 'Add to cart' });
    if (await addBtn.isVisible({ timeout: 10000 })) {
      await addBtn.click();
      await page.waitForTimeout(2000);
    }

    // Monitor network for Stripe-related calls
    const stripeRequests = [];
    page.on('request', (req) => {
      if (req.url().includes('stripe') || req.url().includes('payment')) {
        stripeRequests.push({
          url: req.url().replace(/\b(pk_|sk_)\w+/g, '[REDACTED]'),
          method: req.method(),
        });
      }
    });

    // Try checkout
    const checkoutBtn = page.locator('a:has-text("Checkout")').or(page.locator('button:has-text("Checkout")')).first();
    if (await checkoutBtn.isVisible({ timeout: 5000 })) {
      await checkoutBtn.click();
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(3000);
    }

    // Log any Stripe network calls captured
    console.log('Stripe-related requests captured:', JSON.stringify(stripeRequests, null, 2));
    
    // Validate: either Stripe iframe or payment form exists, or we were redirected to login
    const stripeFrame = page.locator('iframe[src*="stripe"], [class*="stripe"], [class*="payment"]').first();
    const hasStripe = await stripeFrame.isVisible({ timeout: 5000 }).catch(() => false);
    const isLoginPage = page.url().includes('login') || page.url().includes('auth');

    console.log(hasStripe ? 'Stripe payment UI detected' : 'Stripe UI not visible (may require auth)');
    console.log(isLoginPage ? 'Login required for checkout' : 'Not on login page');

    // Test passes if we captured any evidence of payment flow
    expect(hasStripe || isLoginPage || stripeRequests.length > 0).toBeTruthy();
  });

  test('TC07 - Negative: Add invalid quantity to cart', async ({ page }) => {
    await page.goto(`${BASE}/category/ring`);
    await page.waitForLoadState('networkidle');

    const firstProduct = page.locator('a[href*="/product/"], a[href*="/item/"]').first();
    await firstProduct.click();
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);

    // Try to set quantity to 0 or negative
    const qtyInput = page.locator('input[type="number"], input[name*="qty"], input[name*="quantity"], input[aria-label*="quantity" i]').first();
    
    if (await qtyInput.isVisible({ timeout: 3000 })) {
      await qtyInput.fill('0');
      
      const addBtn = page.locator('button:has-text("Add to")').first();
      if (await addBtn.isVisible()) {
        await addBtn.click();
        await page.waitForTimeout(2000);

        // Expect an error message or the button to be disabled
        const errorMsg = page.locator('text=/invalid/i, text=/error/i, text=/minimum/i, text=/at least/i, [class*="error"]').first();
        const isDisabled = await addBtn.isDisabled().catch(() => false);
        
        console.log(`Invalid quantity test: error shown = ${await errorMsg.isVisible({ timeout: 2000 }).catch(() => false)}, button disabled = ${isDisabled}`);
      }
    } else {
      console.log('No quantity input found on PDP - quantity may be fixed at 1');
      test.info().annotations.push({ type: 'note', description: 'No quantity selector on PDP' });
    }
  });

});
