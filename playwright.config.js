// @ts-check
const { defineConfig, devices } = require('@playwright/test');
require('dotenv').config(); // ✅ enable .env for local

module.exports = defineConfig({
  testDir: './tests',

  fullyParallel: true,

  forbidOnly: !!process.env.CI,

  retries: process.env.CI ? 2 : 0,

  workers: process.env.CI ? 1 : undefined,

  // ✅ FIXED REPORTER (IMPORTANT for CI + artifacts)
  reporter: [
    ['html'],
    ['junit', { outputFile: 'test-results/results.xml' }]
  ],

  timeout: 90000,
  use: {
    trace: 'on-first-retry',

    // ✅ Better stability
    navigationTimeout: 60000,
    actionTimeout: 15000,

    headless: true,
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
});