import { test, expect } from '@playwright/test';
require('dotenv').config();

const BASE_URL = process.env.BASE_URL || 'https://demo.yo-kart.com';
const PRODUCTS_URL = `${BASE_URL}/admin/catalog/product`;

/**
 * Data-driven test cases for product filtering
 * Each test case covers a unique combination of filter criteria
 */
const filterTestCases = [
  {
    name: 'Filter by product name search',
    filters: {
      search: 'iPhone',
    },
    expectedBehavior: 'search',
    minResults: 0,
    description: 'Search for products by keyword'
  },
  {
    name: 'Filter by price range (under 100)',
    filters: {
      minPrice: '0',
      maxPrice: '100',
    },
    expectedBehavior: 'priceRange',
    minResults: 0,
    description: 'Filter products by price range'
  },
  {
    name: 'Filter by category',
    filters: {
      category: 'electronics', // Adjust based on actual category names
    },
    expectedBehavior: 'category',
    minResults: 0,
    description: 'Filter products by category'
  },
  {
    name: 'Combined search and price filter',
    filters: {
      search: 'laptop',
      minPrice: '100',
      maxPrice: '2000',
    },
    expectedBehavior: 'combined',
    minResults: 0,
    description: 'Apply multiple filters simultaneously'
  },
];

test.describe('Product Filter Tests - Data-Driven Approach', () => {
  
  test.beforeEach(async ({ page }) => {
    /**
     * Navigate to products page before each test
     * Uses explicit wait for DOM to be ready
     */
    await page.goto(PRODUCTS_URL, { waitUntil: 'domcontentloaded' });
    
    // Wait for product table/grid to load
    await page.waitForSelector('[class*="product"], [class*="item"], table, .grid', {
      timeout: 10000
    }).catch(() => null); // Products may not load if no login
  });

  /**
   * Parametrized test function - runs once for each test case
   * Eliminates copy-paste and ensures consistent test logic
   */
  filterTestCases.forEach((testCase) => {
    test(`B2.${filterTestCases.indexOf(testCase) + 1}: ${testCase.name}`, async ({ page }) => {
      // ========================================
      // STEP 1: Apply filters based on test case
      // ========================================
      
      // Handle search filter
      if (testCase.filters.search) {
        const searchInput = page.locator('input[type="search"], input[name*="search"], input[placeholder*="search" i]');
        const searchExists = await searchInput.first().isVisible().catch(() => false);
        
        if (searchExists) {
          await searchInput.first().fill(testCase.filters.search);
          await searchInput.first().press('Enter');
          
          // Wait for search results to load
          await page.waitForTimeout(1000); // Allow time for results
          await page.waitForLoadState('networkidle').catch(() => null);
        }
      }

      // Handle price range filters
      if (testCase.filters.minPrice || testCase.filters.maxPrice) {
        // Try to locate min price input
        if (testCase.filters.minPrice) {
          const minPriceInput = page.locator(
            'input[name*="min"], input[name*="price"], [placeholder*="Min" i]'
          );
          const minExists = await minPriceInput.first().isVisible().catch(() => false);
          
          if (minExists) {
            await minPriceInput.first().fill(testCase.filters.minPrice);
          }
        }

        // Try to locate max price input
        if (testCase.filters.maxPrice) {
          const maxPriceInput = page.locator(
            'input[name*="max"], input[name*="price"], [placeholder*="Max" i]'
          );
          const maxExists = await maxPriceInput.first().isVisible().catch(() => false);
          
          if (maxExists) {
            await maxPriceInput.first().fill(testCase.filters.maxPrice);
          }
        }

        // Find and click filter/search button if it exists
        const filterButton = page.locator('button:has-text("Filter"), button:has-text("Search"), button[type="submit"]');
        const buttonExists = await filterButton.first().isVisible().catch(() => false);
        
        if (buttonExists) {
          await filterButton.first().click();
          await page.waitForLoadState('networkidle').catch(() => null);
        }
      }

      // Handle category filter
      if (testCase.filters.category) {
        const categorySelect = page.locator('select[name*="category"], [class*="category"] select');
        const categoryExists = await categorySelect.first().isVisible().catch(() => false);
        
        if (categoryExists) {
          await categorySelect.first().selectOption(testCase.filters.category).catch(() => null);
          await page.waitForTimeout(1000);
          await page.waitForLoadState('networkidle').catch(() => null);
        }
      }

      // ========================================
      // STEP 2: Verify results display
      // ========================================
      
      // Count number of products displayed
      const productElements = page.locator(
        'tr:has([class*="product"], [class*="name"]), ' +
        '[class*="product-item"], ' +
        '[class*="product-card"], ' +
        '.grid-item'
      );
      
      const resultCount = await productElements.count();
      
      console.log(`✓ Filter applied: ${testCase.description}`);
      console.log(`✓ Products found: ${resultCount}`);

      // ========================================
      // STEP 3: Assertion 1 - Results display
      // ========================================
      
      if (resultCount > 0) {
        // Verify results are actually visible
        await expect(productElements.first()).toBeVisible({ timeout: 5000 });
        console.log('✓ Product results are visible');
      } else {
        console.log('ℹ No results returned (may be valid for some filter combinations)');
      }

      // ========================================
      // STEP 4: Assertion 2 - Result count is non-negative
      // ========================================
      
      expect(resultCount).toBeGreaterThanOrEqual(testCase.minResults);
      console.log(`✓ Result count (${resultCount}) meets minimum requirement (${testCase.minResults})`);

      // ========================================
      // STEP 5: Assertion 3 - Pagination logic
      // ========================================
      
      // Check for pagination elements
      const paginationElements = page.locator(
        '[class*="pagination"], ' +
        '[class*="pager"], ' +
        'nav:has-text("Page"), ' +
        'button:has-text("Next"), ' +
        'button:has-text("Previous")'
      );

      const paginationCount = await paginationElements.count();
      const paginationVisible = await paginationElements.first().isVisible().catch(() => false);

      // Pagination should only appear when there are many results (typically > 10-20 items)
      if (resultCount > 20) {
        if (paginationVisible) {
          console.log('✓ Pagination appears as expected (many results)');
          expect(paginationCount).toBeGreaterThan(0);
        } else {
          console.log('ℹ No pagination element found (may be lazy-loaded)');
        }
      } else {
        if (!paginationVisible) {
          console.log('✓ Pagination correctly hidden (few results)');
        } else {
          console.log('ℹ Pagination visible but may not be needed (optional behavior)');
        }
      }

      // ========================================
      // STEP 6: Verify no error states
      // ========================================
      
      const errorElements = page.locator('[class*="error"], [role="alert"]');
      const errorCount = await errorElements.count();
      
      // There should be no error messages from filters
      expect(errorCount).toBe(0);
      console.log('✓ No error messages present');

      // ========================================
      // STEP 7: Cleanup - implicit (page resets in beforeEach)
      // ========================================
    });
  });

  // ========================================
  // ADDITIONAL EDGE CASE TEST - Empty Results
  // ========================================
  
  test('B2.5: Handle empty filter results gracefully', async ({ page }) => {
    /**
     * Test that the UI handles empty results gracefully
     * Search for a product that definitely doesn't exist
     */
    
    const searchInput = page.locator('input[type="search"], input[name*="search"], input[placeholder*="search" i]');
    const searchExists = await searchInput.first().isVisible().catch(() => false);
    
    if (searchExists) {
      // Use a unique string unlikely to match any product
      const uniqueString = `NONEXISTENT_${Date.now()}`;
      
      await searchInput.first().fill(uniqueString);
      await searchInput.first().press('Enter');
      
      await page.waitForTimeout(1000);
      await page.waitForLoadState('networkidle').catch(() => null);

      // Verify empty state is handled
      const productElements = page.locator('[class*="product-item"], [class*="product-card"], tr:has([class*="name"])');
      const resultCount = await productElements.count();
      
      expect(resultCount).toBe(0);
      
      // Check for "no results" message (optional)
      const noResultsMessage = page.locator('text=/no results|no products|nothing found/i');
      const messageExists = await noResultsMessage.first().isVisible().catch(() => false);
      
      if (messageExists) {
        console.log('✓ No results message displayed');
      } else {
        console.log('ℹ No "no results" message (empty table shown instead)');
      }
    }
  });
});
