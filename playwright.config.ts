import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: 'tests',
  testMatch: '*.e2e.ts',
  use: { baseURL: 'http://127.0.0.1:4606', headless: true },
  webServer: { command: 'npm start', url: 'http://127.0.0.1:4606/api/health', reuseExistingServer: !process.env.CI },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], launchOptions: process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {} } },
    { name: 'mobile-viewport', use: { ...devices['iPhone 13'], defaultBrowserType: 'chromium', launchOptions: process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {} } },
  ],
});
