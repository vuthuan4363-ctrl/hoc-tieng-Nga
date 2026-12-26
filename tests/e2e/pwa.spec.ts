import { closeSync, openSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { test as base, expect, type Page } from '@playwright/test';
import { setupAccess } from './access';
import { expectNoSeriousA11y } from './fixtures';

/** Thông báo PWA: cần service worker thật. */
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
test.describe.configure({ mode: 'serial' });

const SW = resolve('dist/sw.js');

/**
 * Giả lập một lần deploy mới: đổi một ký tự revision trong dist/sw.js (giữ nguyên độ dài để máy chủ
 * preview không lệch Content-Length), cho trình duyệt kiểm tra cập nhật, rồi khôi phục file.
 * (Playwright không chặn được request tải script service worker nên không dùng route.)
 */
async function withLock<T>(fn: () => Promise<T>): Promise<T> {
  // Các project (375/1280) chạy song song ở worker khác nhau nhưng dùng chung dist/sw.js.
  const lock = `${SW}.lock`;
  for (;;) {
    try {
      closeSync(openSync(lock, 'wx'));
      break;
    } catch {
      await new Promise((r) => setTimeout(r, 100));
    }
  }
  try {
    return await fn();
  } finally {
    rmSync(lock, { force: true });
  }
}

async function deployNewVersion(page: Page) {
  await withLock(() => deployLocked(page));
}

async function deployLocked(page: Page) {
  const orig = readFileSync(SW, 'utf8');
  const changed = orig.replace(
    /revision:"([0-9a-f])/,
    (_, c: string) => `revision:"${c === '0' ? '1' : '0'}`,
  );
  expect(changed).not.toBe(orig);
  writeFileSync(SW, changed);
  try {
    await page.evaluate(async () => (await navigator.serviceWorker.getRegistration())?.update());
    await expect(page.getByText('Đã có phiên bản mới')).toBeVisible({ timeout: 30_000 });
  } finally {
    writeFileSync(SW, orig);
  }
}

async function controlled(page: Page) {
  // Chế độ «prompt»: SW đầu tiên chỉ kiểm soát trang từ lần tải sau.
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
}

test('ghi chú «sẵn sàng offline» chỉ hiện một lần, nằm trong thanh trên, không che nội dung', async ({
  page,
}) => {
  await page.goto('./#/');
  const note = page.getByRole('status').filter({ hasText: 'sẵn sàng dùng offline' });
  await expect(note).toBeVisible({ timeout: 30_000 });
  // Nằm trong thanh trên (trong luồng trang): nội dung chính bắt đầu bên dưới nó.
  await expect(page.locator('header').getByText('sẵn sàng dùng offline')).toBeVisible();
  const n = (await note.boundingBox())!;
  const main = (await page.locator('main').boundingBox())!;
  expect(n.y + n.height).toBeLessThanOrEqual(main.y + 1);
  await expectNoSeriousA11y(page, 'pwa-offline-ready');
  await note.getByRole('button', { name: 'Đóng' }).click();
  await expect(note).toHaveCount(0);
  // Cài lại service worker từ đầu (sự kiện «sẵn sàng offline» đến lần nữa): không báo lại.
  await page.evaluate(async () => {
    for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister();
    for (const k of await caches.keys()) await caches.delete(k);
  });
  await page.reload();
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.waitForTimeout(1500);
  await expect(page.getByText('sẵn sàng dùng offline')).toHaveCount(0);
});

test('có phiên bản mới: hiện thanh «Đã có phiên bản mới — Tải lại», bấm thì tải bản mới', async ({
  page,
}) => {
  await page.goto('./#/');
  await controlled(page);
  await deployNewVersion(page);
  const bar = page.getByRole('status').filter({ hasText: 'Đã có phiên bản mới' });
  // Thanh nằm trong thanh trên (dính khi cuộn) và không che nội dung chính.
  await expect(page.locator('header').getByText('Đã có phiên bản mới')).toBeVisible();
  await expectNoSeriousA11y(page, 'pwa-update');
  await page.evaluate(() => window.scrollTo(0, 2000));
  await expect(bar).toBeInViewport();
  await Promise.all([
    page.waitForEvent('framenavigated'),
    bar.getByRole('button', { name: 'Tải lại' }).click(),
  ]);
  await expect(page.getByText('Đã có phiên bản mới')).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('«Để sau» ẩn thanh cập nhật', async ({ page }) => {
  await page.goto('./#/');
  await controlled(page);
  await deployNewVersion(page);
  await page.getByRole('button', { name: 'Để sau' }).click();
  await expect(page.getByText('Đã có phiên bản mới')).toHaveCount(0);
});
