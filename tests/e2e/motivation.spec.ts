/**
 * UX2-4 «Động lực hằng ngày»: nhiệm vụ hôm nay, trang Thành tích, đổi XP lấy ngày đóng băng,
 * màn hình ăn mừng khi đạt bài kiểm tra cuối Unit.
 */
import type { Page } from '@playwright/test';
import { expect, expectNoSeriousA11y, gotoApp, test } from './fixtures';

/** Ghi thêm hoạt động (XP) cho hôm nay thẳng vào IndexedDB. */
async function seedXp(page: Page, xp: number) {
  await page.evaluate(async (xp) => {
    const db = await new Promise<IDBDatabase>((res, rej) => {
      const r = indexedDB.open('hoc-tieng-nga');
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    const d = new Date();
    const day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const tx = db.transaction('activity', 'readwrite');
    tx.objectStore('activity').put({ day, seconds: 0, xp, exercises: 0, reviews: 0, newWords: 0 });
    await new Promise((res, rej) => {
      tx.oncomplete = res;
      tx.onerror = () => rej(tx.error);
    });
    db.close();
  }, xp);
}

test('trang Thành tích: 3 nhiệm vụ, chuỗi ngày, 12 huy hiệu; vào được từ menu', async ({
  page,
}) => {
  await gotoApp(page, '/');
  const quests = page.getByRole('region', { name: 'Nhiệm vụ hôm nay' });
  await expect(quests.getByRole('listitem')).toHaveCount(3);
  await gotoApp(page, '/more');
  await page.getByRole('link', { name: /Thành tích/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Thành tích' })).toBeVisible();
  await expect(page).toHaveTitle(/Thành tích/);
  await expect(
    page.getByRole('region', { name: 'Nhiệm vụ hôm nay' }).getByRole('listitem'),
  ).toHaveCount(3);
  await expect(page.getByRole('heading', { name: 'Huy hiệu (0/12)' })).toBeVisible();
  // Người mới: chưa đủ XP để đổi ngày đóng băng.
  await expect(page.getByRole('button', { name: /Đổi 200 XP/ })).toBeDisabled();
  await expect(page.getByText('Cần thêm 200 XP.')).toBeVisible();
  await expect(page.getByText(/bảng xếp hạng/)).toBeVisible();
  await expectNoSeriousA11y(page, 'Thành tích');
});

test('đổi XP lấy ngày đóng băng dự trữ, tối đa 2', async ({ page }) => {
  await gotoApp(page, '/');
  await seedXp(page, 450);
  await gotoApp(page, '/achievements');
  const buy = page.getByRole('button', { name: /Đổi 200 XP/ });
  await buy.click();
  await expect(page.getByRole('status').filter({ hasText: 'Đã đổi 200 XP' })).toBeVisible();
  await expect(page.getByText('1/2')).toBeVisible();
  await expect(page.getByText('250', { exact: true })).toBeVisible();
  await buy.click();
  await expect(page.getByText('2/2')).toBeVisible();
  await expect(buy).toBeDisabled();
  await expect(page.getByText('Đã có đủ 2 ngày dự trữ.')).toBeVisible();
  // Tổng XP ở thanh trên không giảm.
  await expect(page.getByTitle('Điểm kinh nghiệm (XP)')).toContainText('450');
});

test('đạt bài kiểm tra cuối Unit: màn hình ăn mừng, huy hiệu mới, Esc đóng', async ({ page }) => {
  // Rút bài kiểm tra của a0-01 còn 1 câu để đi hết nhanh (dữ liệu cùng origin, không gọi ra ngoài).
  await page.route('**/data/a0/a0-01.json', async (route) => {
    const res = await route.fetch();
    const unit = (await res.json()) as { summary: { test: { id: string }[] } };
    unit.summary.test = unit.summary.test.filter((x) => x.id === 'a0-01.t01');
    await route.fulfill({ response: res, json: unit });
  });
  await gotoApp(page, '/unit/a0-01/summary');
  await page.getByRole('button', { name: 'Bắt đầu' }).first().click();
  const ex = page.getByRole('dialog');
  await ex.locator('label').filter({ hasText: '[r] rung' }).click();
  await ex.getByRole('button', { name: 'Kiểm tra' }).click();
  await ex.getByRole('button', { name: /Xem kết quả|Tiếp/ }).click();

  const party = page.getByRole('dialog', { name: 'Hoàn thành Unit!' });
  await expect(party).toBeVisible();
  await expect(party.getByText('Hoàn thành Unit đầu tiên')).toBeVisible();
  await expect(party.getByRole('link', { name: 'Học tiếp' })).toBeFocused();
  await expectNoSeriousA11y(page, 'Màn hình ăn mừng');
  await page.keyboard.press('Escape');
  await expect(party).toHaveCount(0);

  await gotoApp(page, '/achievements');
  await expect(page.getByRole('heading', { name: 'Huy hiệu (1/12)' })).toBeVisible();
  await expect(page.getByText(/Đạt ngày \d{2}\/\d{2}\/\d{4}/)).toBeVisible();
});

test('màn hình ăn mừng: «Xem thành tích» mở trang Thành tích', async ({ page }) => {
  await page.route('**/data/a0/a0-01.json', async (route) => {
    const res = await route.fetch();
    const unit = (await res.json()) as { summary: { test: { id: string }[] } };
    unit.summary.test = unit.summary.test.filter((x) => x.id === 'a0-01.t01');
    await route.fulfill({ response: res, json: unit });
  });
  await gotoApp(page, '/unit/a0-01/summary');
  await page.getByRole('button', { name: 'Bắt đầu' }).first().click();
  const ex = page.getByRole('dialog');
  await ex.locator('label').filter({ hasText: '[r] rung' }).click();
  await ex.getByRole('button', { name: 'Kiểm tra' }).click();
  await ex.getByRole('button', { name: /Xem kết quả|Tiếp/ }).click();
  await page
    .getByRole('dialog', { name: 'Hoàn thành Unit!' })
    .getByRole('link', { name: 'Xem thành tích' })
    .click();
  await expect(page.getByRole('heading', { level: 1, name: 'Thành tích' })).toBeVisible();
  await expect(page.getByRole('dialog', { name: 'Hoàn thành Unit!' })).toHaveCount(0);
});
