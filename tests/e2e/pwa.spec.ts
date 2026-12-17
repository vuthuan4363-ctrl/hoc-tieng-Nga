import { closeSync, openSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { test as base, expect, type Page } from '@playwright/test';
import { expectNoSeriousA11y } from './fixtures';

/** Thông báo PWA: cần service worker thật. */
const test = base.extend({});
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

/** Toast không được chồng lên thanh điều hướng đáy (nếu thanh đó đang hiện). */
async function expectToastAboveNav(page: Page) {
  const toast = page.getByRole('status').filter({ hasText: 'sẵn sàng dùng offline' });
  await expect(toast).toBeVisible();
  const t = (await toast.boundingBox())!;
  const nav = page.locator('nav[aria-label]').last();
  if (await nav.isVisible()) {
    const n = (await nav.boundingBox())!;
    expect(t.y + t.height).toBeLessThanOrEqual(n.y - 4);
    // Cả thanh đáy vẫn bấm được.
    await expect(nav.getByRole('link', { name: 'Từ điển' })).toBeVisible();
  } else {
    const vh = page.viewportSize()!.height;
    expect(t.y + t.height).toBeLessThanOrEqual(vh);
  }
}

test('toast «sẵn sàng offline» nằm trên thanh điều hướng đáy, kể cả khi chữ 200%', async ({
  page,
}) => {
  await page.goto('./#/');
  await expectToastAboveNav(page);
  // Phóng chữ 200% (Cài đặt → cỡ chữ) làm thanh đáy cao lên: toast phải dời lên theo.
  await page.evaluate(() => document.documentElement.style.setProperty('--font-scale', '2'));
  await page.evaluate(() => (document.documentElement.style.fontSize = '200%'));
  await page.waitForTimeout(200);
  await expectToastAboveNav(page);
  await expectNoSeriousA11y(page, 'pwa-toast');
  await page.getByRole('button', { name: 'Đóng' }).click();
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
