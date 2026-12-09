import { defineConfig, devices } from '@playwright/test';
import 'dotenv/config';

const isCI = !!process.env.CI;

export default defineConfig({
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
      use: {
        ...devices['Desktop Chrome'],
        baseURL: process.env.UI_BASE_URL ?? 'https://demo.playwright.dev',
      },
    },
    {
      name: 'mobile',
      testDir: './tests/ui',
      grep: /@mobile/,
      use: {
        ...devices['Pixel 7'],
        baseURL: process.env.UI_BASE_URL ?? 'https://demo.playwright.dev',
      },
    },
    {
      name: 'ui-firefox',
      testDir: './tests/ui',
      grepInvert: /@mobile/,
      use: {
        ...devices['Desktop Firefox'],
        baseURL: process.env.UI_BASE_URL ?? 'https://demo.playwright.dev',
      },
    },
    {
      name: 'ui-webkit',
      testDir: './tests/ui',
      grepInvert: /@mobile/,
      use: {
        ...devices['Desktop Safari'],
        baseURL: process.env.UI_BASE_URL ?? 'https://demo.playwright.dev',
      },
    },
    {
      name: 'mobile-ios',
      testDir: './tests/ui',
      grep: /@mobile/,
      use: {
        ...devices['iPhone 14'],
        baseURL: process.env.UI_BASE_URL ?? 'https://demo.playwright.dev',
      },
    },
    {
      name: 'api',
      testDir: './tests/api',
      use: {
        baseURL: process.env.API_BASE_URL ?? 'https://restful-booker.herokuapp.com',
        extraHTTPHeaders: { Accept: 'application/json' },
      },
    },
  ],
});
