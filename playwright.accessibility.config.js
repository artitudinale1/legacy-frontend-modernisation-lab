const { defineConfig } = require('@playwright/test');
const functional = require('./playwright.config');

module.exports = defineConfig({
  ...functional,
  testDir: './tests/accessibility',
  outputDir: './test-results/accessibility',
  workers: 1,
  use: {
    ...functional.use,
    deviceScaleFactor: 1,
    locale: 'en-US',
    timezoneId: 'UTC',
    colorScheme: 'light',
  },
});
