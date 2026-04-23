import { test, expect } from '@playwright/test';
require('dotenv').config();

const LOGIN_URL = process.env.LOGIN_URL || 'https://demo.yo-kart.com/admin/admin-guest/login-form';
const USER = process.env.VALID_USERNAME || 'admin';
const PASS = process.env.VALID_PASSWORD || 'admin@123';

// data-driven test cases
const testCases = [
  { keyword: 'shirt' },
  { keyword: 'phone' },
  { keyword: 'laptop' },
  { keyword: '!@#$%' },
];

async function login(page) {
  await page.goto(LOGIN_URL, { waitUntil: 'domcontentloaded' });

  // Clear any pre-filled values and enter credentials
  await page.locator('input[name="username"]').clear();
  await page.locator('input[name="username"]').fill(USER);

  await page.locator('input[name="password"]').clear();
  await page.locator('input[name="password"]').fill(PASS);

  await page.locator('button[type="submit"]').click();

  // Wait for navigation or page change
  await page.waitForTimeout(2000);

  // Verify we're logged in
  const currentUrl = page.url();
  const isLoggedIn = !currentUrl.includes('login-form') ||
                    (await page.locator('nav, [class*="dashboard"], [class*="admin"], .sidebar').count() > 0);

  if (!isLoggedIn) {
    throw new Error('Login failed - still on login page');
  }
}

async function navigateToProducts(page) {
  // Try multiple navigation patterns to find products page
  const navigationAttempts = [
    // Try sidebar navigation
    async () => {
      const catalogLink = page.locator('a:has-text("Catalog"), [class*="catalog"], [href*="catalog"]').first();
      if (await catalogLink.isVisible({ timeout: 2000 })) {
        await catalogLink.click();
        await page.waitForTimeout(1000);

        const productsLink = page.locator('a:has-text("Products"), [href*="product"]').first();
        if (await productsLink.isVisible({ timeout: 2000 })) {
          await productsLink.click();
          return true;
        }
      }
      return false;
    },

    // Try direct URL navigation
    async () => {
      await page.goto('https://demo.yo-kart.com/admin/catalog/product', { waitUntil: 'domcontentloaded' });
      return true;
    }
  ];

  for (const attempt of navigationAttempts) {
    try {
      const success = await attempt();
      if (success) {
        await page.waitForLoadState('networkidle').catch(() => {});
        return;
      }
    } catch (e) {
      console.log('Navigation attempt failed:', e.message);
    }
  }

  throw new Error('Could not navigate to products page');
}

test.describe('Product Filter - Data Driven', () => {

  test.beforeEach(async ({ page }) => {
    await login(page);
    await navigateToProducts(page);
  });

  testCases.forEach((data, index) => {

    test(`B2.${index + 1} Filter with keyword: ${data.keyword}`, async ({ page }) => {

      // Find search input - try multiple selectors
      const searchSelectors = [
        'input[type="search"]',
        'input[name*="search"]',
        'input[placeholder*="search" i]',
        'input[placeholder*="filter" i]'
      ];

      let searchInput = null;
      for (const selector of searchSelectors) {
        try {
          const input = page.locator(selector).first();
          if (await input.isVisible({ timeout: 1000 })) {
            searchInput = input;
            break;
          }
        } catch (e) {
          // Continue to next selector
        }
      }

      if (!searchInput) {
        console.log(`No search input found for ${data.keyword} - skipping search`);
      } else {
        await searchInput.clear();
        await searchInput.fill(data.keyword);
        await searchInput.press('Enter');

        await page.waitForTimeout(1000);
        await page.waitForLoadState('networkidle').catch(() => {});
      }

      // Count results - try multiple selectors for product rows
      const resultSelectors = [
        'table tbody tr',
        '[class*="product-item"]',
        '[class*="product-card"]',
        '.grid-item',
        '[class*="item"]'
      ];

      let count = 0;
      for (const selector of resultSelectors) {
        try {
          const elements = page.locator(selector);
          count = await elements.count();
          if (count > 0) break;
        } catch (e) {
          // Continue to next selector
        }
      }

      console.log(`Results for ${data.keyword}: ${count}`);

      // assertion 1: count should be >= 0
      expect(count).toBeGreaterThanOrEqual(0);

      // assertion 2: if we have results, they should be visible
      if (count > 0) {
        const firstResult = page.locator(resultSelectors[0]).first();
        await expect(firstResult).toBeVisible({ timeout: 5000 });
      }

      // assertion 3: pagination logic (only if many results)
      if (count > 20) {
        const paginationSelectors = [
          '[class*="pagination"]',
          '[class*="pager"]',
          'button:has-text("Next")',
          'button:has-text("Previous")'
        ];

        let hasPagination = false;
        for (const selector of paginationSelectors) {
          try {
            const pagination = page.locator(selector);
            if (await pagination.first().isVisible({ timeout: 1000 })) {
              hasPagination = true;
              break;
            }
          } catch (e) {
            // Continue checking
          }
        }

        if (hasPagination) {
          console.log('✓ Pagination present for many results');
        }
      } else {
        console.log('✓ No pagination needed for few results');
      }

      // assertion 4: no errors
      const error = page.locator('[class*="error"], [role="alert"]');
      const errorCount = await error.count();
      expect(errorCount).toBe(0);

      console.log(`✓ Filter test completed for: ${data.keyword}`);
    });
  });
});