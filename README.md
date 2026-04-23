# YO-KART QA Automation Tests

Comprehensive Playwright-based test suite for YO-KART e-commerce admin panel with focus on **Login**, **Product Filtering**, and **Reliability**.

## 📋 Test Coverage

### B1 — Admin Login Tests ✅
- **Successful Login**: Verify dashboard loads with correct admin credentials
- **Wrong Password**: Assert appropriate error message appears
- **Empty Fields**: Validate required field messages

Test file: [`tests/demo.yo-kartlogin.spec.js`](tests/demo.yo-kartlogin.spec.js)

### B2 — Product Filter Tests (Data-Driven) ✅
- **Parametrized approach**: Single test function handles 4+ filter combinations
- **Filter scenarios**:
  1. Search by product name
  2. Filter by price range
  3. Filter by category
  4. Combined filters (search + price)
  5. Empty results handling

**Key assertions** (per scenario):
- Results display correctly
- Result count is non-negative
- Pagination appears only when needed (>20 results)
- No error states

Test file: [`tests/product-filter.spec.js`](tests/product-filter.spec.js)

### B3 — Reliability Features ✅
- **Explicit waits** (no sleep): `waitForSelector`, `waitForLoadState`, `waitForNavigation`
- **Flake-resilient selectors**: Multiple fallback locators, semantic selectors
- **Clean teardown**: `beforeEach`/`afterEach` hooks for test isolation
- **Error handling**: Try-catch blocks with graceful fallbacks
- **Logging**: Detailed console output for debugging

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** 16+ ([download](https://nodejs.org/))
- **Git** (for cloning repo)
- Internet connection (tests run against live demo server)

### Installation

```bash
# 1. Clone or navigate to project directory
cd d:\YOKART_QA_ASSIGNMENT

# 2. Install dependencies
npm install

# 3. Create .env file with test configuration
# (Already provided, but verify these values)
```

### Environment Setup (.env)

The project uses a `.env` file for configuration:

```env
# Test Credentials
LOGIN_URL="your url"
VALID_USERNAME="valid username"
VALID_PASSWORD="valid password"
INVALID_PASSWORD="invalid password"

# Base URL for product tests
BASE_URL="base url"

# Browser settings
HEADLESS=true
TIMEOUT=30000
```

⚠️ **Security Note**: Never commit `.env` with real credentials to version control. The `.gitignore` file protects this.

---

## 📝 Running Tests

### Run All Tests
```bash
npm test
```

Output: Opens HTML report at `playwright-report/index.html`

### Run Specific Test File
```bash
# Login tests only
npm test tests/demo.yo-kartlogin.spec.js

# Product filter tests only
npm test tests/product-filter.spec.js
```

### Run Tests in Headed Mode (see browser)
```bash
npm run test:headed
```

### Run Tests in Debug Mode
```bash
npm run test:debug
```
Opens Playwright Inspector for step-by-step debugging.

### Generate Test Code (Codegen)
```bash
npm run codegen
```

---

## 📊 Test Reports

After running tests, view the HTML report:

```bash
# Automatically opens in browser
npx playwright show-report

# Or manually open
playwright-report/index.html
```

**Report includes**:
- Test duration & status
- Screenshot/video on failure
- Console logs
- Browser & OS info

---

## 🏗️ Project Structure

```
YOKART_QA_ASSIGNMENT/
├── .env                              # Test configuration (credentials, URLs)
├── .gitignore                        # Git ignore rules (protects .env)
├── .github/
│   └── workflows/
│       └── playwright.yml            # GitHub Actions CI/CD workflow
├── playwright.config.js              # Playwright configuration
├── package.json                      # Dependencies & scripts
├── README.md                         # This file
├── tests/
│   ├── demo.yo-kartlogin.spec.js    # B1: Login tests
│   ├── product-filter.spec.js       # B2: Product filter tests (data-driven)
│   └── inspect.spec.js              # Utility: Page structure inspector
└── test-results/                     # Test execution reports

```

---

## 🔧 Configuration (playwright.config.js)

Key settings:

| Setting | Value | Purpose |
|---------|-------|---------|
| `testDir` | `./tests` | Location of test files |
| `fullyParallel` | `true` | Run tests in parallel (faster) |
| `workers` | `undefined` | Use all CPU cores |
| `retries` | `0` | No retries (CI: 2 retries) |
| `reporter` | `html` | Generate HTML report |
| `timeout` | `30s` | Test timeout per test |
| `trace` | `on-first-retry` | Capture trace on failure |

**Browsers tested**: Chromium, Firefox, WebKit

---

## ✅ Quality Standards Applied

### Explicit Waits (No Sleep)
```javascript
// ❌ Bad
await page.waitForTimeout(1000);

// ✅ Good
await page.waitForLoadState('networkidle');
await page.waitForSelector('button[type="submit"]', { timeout: 5000 });
await page.locator('div').first().waitFor({ timeout: 5000 });
```

### Flake-Resistant Selectors
```javascript
// ❌ Brittle
await page.locator('body > div > button').click();

// ✅ Robust
await page.locator('button[type="submit"]').click();
await page.locator('input[name="username"]').fill('user');
await page.getByRole('button', { name: 'Login' }).click();
```

### Clean Teardown
```javascript
test.beforeEach(async ({ page }) => {
  // Setup before each test
});

test.afterEach(async ({ page }) => {
  // Cleanup after each test (automatic in Playwright)
});
```

### Data-Driven Tests (No Copy-Paste)
```javascript
const testCases = [
  { name: 'Test 1', filters: {...} },
  { name: 'Test 2', filters: {...} }
];

testCases.forEach((testCase) => {
  test(testCase.name, async ({ page }) => {
    // Single test function runs for each case
  });
});
```

---

## 🔄 GitHub Actions CI/CD (Bonus)

**Automatic testing on push to main branch**

Workflow file: `.github/workflows/playwright.yml`

Features:
- ✅ Runs on every push to `main`
- ✅ Headless browser execution
- ✅ Multi-browser testing (chromium, firefox, webkit)
- ✅ Automatic report upload
- ✅ Test summary in PR comments

### Manually Trigger Workflow
```bash
git push origin main
```

View results: GitHub → Actions tab → Latest workflow run

---

## 🐛 Troubleshooting

### Tests timeout
- Increase timeout in `.env`: `TIMEOUT=45000`
- Check internet connection (tests use live demo server)

### Selectors not found
Run the inspector to verify current page structure:
```bash
npm run codegen
```

### Environment variables undefined
Verify `.env` file exists and contains all required variables:
```bash
cat .env
```

### Login fails
- Verify credentials in `.env` are correct
- Check if demo server is accessible: https://demo.yo-kart.com/admin/
- Check for "Too many attempts" rate limiting (wait a few minutes)

---

## 📦 Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `@playwright/test` | ^1.40.0 | Test framework |
| `dotenv` | ^16.1.4 | Environment variable loader |

Install: `npm install`

---

## 📄 License & Author

**Project**: YO-KART QA Assignment
**Framework**: Playwright (JavaScript)
**Created**: April 2026

---

## 🎯 Next Steps

1. ✅ Run all tests: `npm test`
2. ✅ View HTML report: `npx playwright show-report`
3. ✅ Check GitHub Actions: Push to main branch
4. ✅ Extend tests: Add more filter scenarios or pages

---

## 📞 Support

For issues or questions:
1. Check troubleshooting section above
2. Review test logs: `npm test` output
3. Inspect page: `npm run codegen`
4. View detailed report: `playwright-report/index.html`
5. Loom video- https://www.loom.com/share/d27291a9082c4b23ab649a01cbcd4d58
---

**Happy Testing! 🚀**