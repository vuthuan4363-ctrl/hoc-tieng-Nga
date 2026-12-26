/**
 * UX2-6 «Cài app lên màn hình chính»: lời mời một lần sau Unit đầu tiên, trang hướng dẫn theo máy,
 * mở lại được từ Cài đặt, Giới thiệu, trang Thêm.
 */
import type { Page } from '@playwright/test';
import { expect, expectNoSeriousA11y, gotoApp, test } from './fixtures';

async function passFirstUnit(page: Page) {
  // Rút bài kiểm tra của a0-01 còn 1 câu (dữ liệu cùng origin).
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
  return page.getByRole('dialog', { name: 'Hoàn thành Unit!' });
}

test('xong Unit đầu tiên: mời cài app một lần, mở trang hướng dẫn', async ({ page }) => {
  const party = await passFirstUnit(page);
  const offer = party.getByRole('region', { name: 'Cài app lên màn hình chính?' });
  await expect(offer).toBeVisible();
  // «Học tiếp» vẫn là nút được focus, lời mời không chen lên trước.
  await expect(party.getByRole('link', { name: 'Học tiếp' })).toBeFocused();
  await expectNoSeriousA11y(page, 'lời mời cài app');
  await offer.getByRole('link', { name: 'Xem cách cài' }).click();
  await expect(page).toHaveURL(/#\/install$/);
  await expect(
    page.getByRole('heading', { level: 1, name: 'Cài app lên màn hình chính' }),
  ).toBeVisible();
  await expect(party).toHaveCount(0);

  // Cờ «đã mời» lưu trong IndexedDB, nên các lần ăn mừng sau không mời lại.
  const flag = await page.evaluate(
    () =>
      new Promise<unknown>((resolve) => {
        const req = indexedDB.open('hoc-tieng-nga');
        req.onsuccess = () => {
          const g = req.result.transaction('kv').objectStore('kv').get('meta:installOfferShown');
          g.onsuccess = () => resolve(g.result);
        };
      }),
  );
  expect(typeof flag).toBe('string');
});

test('trang hướng dẫn: đổi loại máy, các bước đúng từng máy', async ({ page }) => {
  await gotoApp(page, '/install');
  const os = page.getByRole('radiogroup', { name: 'Chọn loại máy của bạn:' });
  await os.getByRole('radio', { name: 'iPhone, iPad' }).click();
  const ios = page.getByTestId('install-ios');
  await expect(ios).toContainText('Safari');
  await expect(ios).toContainText('Chia sẻ');
  await expect(ios).toContainText('Thêm vào MH chính');
  await expectNoSeriousA11y(page, 'hướng dẫn cài iPhone');

  await os.getByRole('radio', { name: 'Android' }).click();
  const android = page.getByTestId('install-android');
  await expect(android).toContainText('Chrome');
  await expect(android).toContainText('Cài đặt ứng dụng');
  await expect(android).toContainText('Thêm vào màn hình chính');

  await os.getByRole('radio', { name: 'Máy khác' }).click();
  await expect(page.getByTestId('install-other')).toContainText('Thêm vào Dock');
  await expectNoSeriousA11y(page, 'hướng dẫn cài máy khác');
});

test('mở lại hướng dẫn từ Cài đặt, Giới thiệu và trang Thêm', async ({ page }) => {
  await gotoApp(page, '/settings');
  await page
    .getByRole('region', { name: 'Cài app lên màn hình chính' })
    .getByRole('link', { name: 'Xem cách cài' })
    .click();
  await expect(page).toHaveURL(/#\/install$/);
  await gotoApp(page, '/about');
  await page.getByRole('link', { name: 'cài app lên màn hình chính' }).click();
  await expect(page).toHaveURL(/#\/install$/);
  await gotoApp(page, '/more');
  await page.getByRole('link', { name: /Cài app/ }).click();
  await expect(page).toHaveURL(/#\/install$/);
  await expect(page).toHaveTitle(/Cài app/);
});
