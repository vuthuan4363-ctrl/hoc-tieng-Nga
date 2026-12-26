import { test as base, expect } from '@playwright/test';
import { setupAccess } from './access';

/** Học offline sau lần tải đầu: cần service worker thật, nên không chặn SW như các test khác. */
const test = base.extend<{ access: undefined }>({
  // Đã nhập mã mời (danh sách mã thử), như các test khác.
  access: [
    async ({ context }, use) => {
      await setupAccess(context);
      await use(undefined);
    },
    { auto: true },
  ],
});
test.use({ serviceWorkers: 'allow' });

test('chạy offline sau lần tải đầu (vỏ app + Unit đã mở)', async ({ page, context, baseURL }) => {
  const origin = new URL(baseURL!).origin;
  const external: string[] = [];
  page.on('request', (r) => {
    if (!r.url().startsWith(origin) && !r.url().startsWith('data:') && !r.url().startsWith('blob:'))
      external.push(r.url());
  });
  await page.goto('./#/learn');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  // Lần tải thứ hai để service worker kiểm soát trang và cache dữ liệu runtime.
  await page.reload();
  await page.evaluate(async () => {
    if (!navigator.serviceWorker.controller)
      await new Promise((r) =>
        navigator.serviceWorker.addEventListener('controllerchange', r, { once: true }),
      );
  });
  await page.evaluate(() => (location.hash = '/unit/a0-01/dialogue'));
  await expect(page.getByText('Nghe cả hội thoại')).toBeVisible();
  await page.evaluate(() => (location.hash = '/learn'));
  await page.getByRole('button', { name: /Tải cấp A0 để học offline/ }).click();
  await expect(page.getByText('Đã tải để học offline')).toBeVisible({ timeout: 30_000 });

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Lộ trình học' })).toBeVisible();
  await page.evaluate(() => (location.hash = '/unit/a0-01/grammar'));
  await expect(page.locator('main h2').first()).toBeVisible();
  await page.evaluate(() => (location.hash = '/dictionary?q=moloko'));
  await expect(page.locator('main strong[lang="ru"]').first()).toBeVisible();
  const audioOk = await page.evaluate(async () => {
    const urls = (await caches.keys()).filter((k) => k === 'level-a0');
    if (!urls.length) return false;
    const c = await caches.open('level-a0');
    return (await c.keys()).some((r) => r.url.includes('/audio/a0/'));
  });
  expect(audioOk).toBe(true);
  expect(external).toEqual([]);
});
