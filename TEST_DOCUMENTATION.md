# YoKart QA Automation Tests

This project contains automated QA tests for the YoKart ecommerce platform using Playwright with JavaScript.

## Project Structure

```
├── package.json                 # Project dependencies and scripts
├── playwright.config.js         # Playwright configuration
├── .gitignore                   # Git ignore file
├── tests/
│   ├── login.spec.js           # Login functionality tests
│   ├── example.spec.js         # Example template tests
│   └── inspect.spec.js         # Diagnostic test for element inspection
└── README.md                    # This file
```

## Setup & Installation

1. Install dependencies:
```bash
npm install
```

## Running Tests

### Run all tests:
```bash
npm test
```

### Run specific test file:
```bash
npm test -- tests/login.spec.js
```

### Run tests in specific browser:
```bash
npm test -- tests/login.spec.js --project=chromium
```

### Run tests with UI:
```bash
npm run test:headed
```

### Debug mode:
```bash
npm run test:debug
```

### Generate test code interactively:
```bash
npm run codegen
```

## Test Cases

### Login Tests (tests/login.spec.js)

#### 1. Successful Login
- **URL**: https://demo.yo-kart.com/admin/admin-guest/login-form
- **Credentials**: 
  - Username: `demoadmin@yo-kart.com`
  - Password: `admin@demo`
- **Expected Result**: User is redirected away from login page to dashboard
- **Assertions**:
  - URL should not contain 'login-form'
  - Dashboard should be visible

#### 2. Wrong Password
- **Credentials**:
  - Username: `demoadmin@yo-kart.com`
  - Password: `wrongpassword123` (invalid)
- **Expected Result**: Error message is displayed
- **Assertions**:
  - Error message is visible
  - Error message contains relevant text (invalid, incorrect, password, failed, error, attempt, limit)
  - User remains on login page
  
#### 3. Empty Fields (Bonus)
- **Expected Result**: Validation messages are displayed for empty fields
- **Assertions**:
  - Validation error messages are visible

## Configuration

The `playwright.config.js` file includes:
- Multiple browser testing (Chromium, Firefox, WebKit)
- HTML reporter for test results
- Extended navigation timeout (45 seconds)
- Screenshots and trace recording on first retry
- Parallel test execution

## Test Results

HTML reports are generated after each test run. To view the last report:
```bash
npx playwright show-report
```

## Selectors Used

The tests use the following element selectors discovered via inspection:
- **Username input**: `input[name="username"]`
- **Password input**: `input[name="password"]`
- **Sign In button**: `button[type="submit"]`
- **Error messages**: `[class*="error"], [class*="alert"], [role="alert"]`

## Notes

- The demo site implements rate limiting after multiple failed login attempts
- Tests include proper waits and error handling for network resilience
- All tests are designed to be independent and can run in any order
