import { defineConfig, devices } from '@playwright/test';
import 'dotenv/config';

const isCI = !!process.env.CI;
const UI_URL = process.env.UI_BASE_URL || 'https://practicesoftwaretesting.com';
const API_URL = process.env.API_BASE_URL || 'https://api.practicesoftwaretesting.com';

export default defineConfig<{}, { apiURL: string }>({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: isCI,
  // Public demo services can be slow; retry only in CI so local runs show flakiness honestly.
  retries: isCI ? 2 : 0,
  workers: isCI ? 2 : undefined,
  reporter: isCI
    ? [['github'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: UI_URL,
    apiURL: API_URL,
    testIdAttribute: 'data-test',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'ui',
      testDir: './tests/ui',
      grepInvert: /@mobile/,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'mobile',
      testDir: './tests/ui',
      grep: /@mobile/,
      use: { ...devices['Pixel 7'] },
    },
    {
      name: 'ui-firefox',
      testDir: './tests/ui',
      grepInvert: /@mobile/,
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'ui-webkit',
      testDir: './tests/ui',
      grepInvert: /@mobile/,
      use: { ...devices['Desktop Safari'] },
    },
    {
      name: 'mobile-ios',
      testDir: './tests/ui',
      grep: /@mobile/,
      use: { ...devices['iPhone 14'] },
    },
    {
      name: 'api',
      testDir: './tests/api',
    },
  ],
});
