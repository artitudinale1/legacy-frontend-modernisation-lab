const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests/functional',
  forbidOnly: Boolean(process.env.CI),
  use: {
    browserName: 'chromium',
    baseURL: 'http://127.0.0.1:18080',
    viewport: { width: 1280, height: 900 },
    trace: 'retain-on-failure',
  },
});
