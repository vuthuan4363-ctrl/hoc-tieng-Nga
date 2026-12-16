import { defineConfig } from '@playwright/test';

/**
 * E2E chạy trên bản build thật (vite preview) ở hai khổ: điện thoại 375px và máy tính 1280px.
 * Chạy `npm run build` trước. Chromium dùng bản cài sẵn của Playwright.
 */
const PORT = 4173;
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}/`,
    locale: 'vi-VN',
    serviceWorkers: 'block',
  },
  projects: [
    {
      name: 'mobile-375',
      use: { viewport: { width: 375, height: 760 }, hasTouch: true, isMobile: true },
    },
    { name: 'desktop-1280', use: { viewport: { width: 1280, height: 860 } } },
  ],
  webServer: {
    command: `npx vite preview --port ${PORT} --strictPort`,
    port: PORT,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
