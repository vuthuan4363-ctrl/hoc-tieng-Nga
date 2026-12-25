/**
 * UX2-3: bàn phím chữ Nga trên màn hình cho mọi ô gõ tiếng Nga; tự ẩn khi máy đã có bàn phím Nga.
 */
import type { Page } from '@playwright/test';
import { expect, expectNoSeriousA11y, gotoApp, test } from './fixtures';

async function openWriting(page: Page) {
  await gotoApp(page, '/unit/a0-01/writing');
  await page.getByRole('button', { name: 'Bắt đầu' }).first().click();
  const dialog = page.getByRole('dialog');
  const box = dialog.getByRole('textbox', { name: 'Bài viết của bạn' });
  await expect(box).toBeVisible();
  return { dialog, box };
}

const kbOf = (scope: ReturnType<Page['getByRole']>) =>
  scope.getByRole('group', { name: 'Bàn phím chữ Nga' });

test('tự mở khi bấm vào ô gõ; phím ЙЦУКЕН, chữ hoa, ё, xoá, Esc đóng', async ({
  page,
  isMobile,
}) => {
  const { dialog, box } = await openWriting(page);
  const kb = kbOf(dialog);
  await expect(kb).toBeHidden();
  await box.click();
  await expect(kb).toBeVisible();
  // Màn hình cảm ứng: không gọi bàn phím của máy chồng lên.
  if (isMobile) await expect(box).toHaveAttribute('inputmode', 'none');
  else await expect(box).not.toHaveAttribute('inputmode', 'none');

  await kb.getByRole('button', { name: 'Chữ hoa' }).click();
  await kb.getByRole('button', { name: 'Э', exact: true }).click();
  for (const ch of ['т', 'о', ' ']) {
    await kb.getByRole('button', { name: ch === ' ' ? 'Dấu cách' : ch, exact: true }).click();
  }
  for (const ch of ['ё', 'ж', 'ъ']) await kb.getByRole('button', { name: ch, exact: true }).click();
  await kb.getByRole('button', { name: 'Xoá lùi' }).click();
  await expect(box).toHaveValue('Это ёж');
  // Phím ở khổ điện thoại vẫn đủ vùng bấm.
  const size = await kb.getByRole('button', { name: 'й', exact: true }).boundingBox();
  expect(size!.height).toBeGreaterThanOrEqual(44);
  expect(size!.width).toBeGreaterThanOrEqual(24);
  await expectNoSeriousA11y(page, 'ru-keyboard-open');

  await box.press('Escape');
  await expect(kb).toBeHidden();
  await expect(box).toBeFocused();
  await dialog.getByRole('button', { name: 'Bàn phím Nga' }).click();
  await expect(kb).toBeVisible();
});

test('gõ chữ Kirin bằng bàn phím của máy thì bàn phím ảo tự ẩn; đặt lại trong Cài đặt', async ({
  page,
}) => {
  const { dialog, box } = await openWriting(page);
  await box.click();
  await expect(kbOf(dialog)).toBeVisible();
  await page.keyboard.type('дом');
  await expect(box).toHaveValue('дом');
  await expect(kbOf(dialog)).toBeHidden();

  // Lần sau: không tự mở nữa, vẫn mở được bằng nút.
  await gotoApp(page, '/settings');
  const again = await openWriting(page);
  await again.box.click();
  await expect(kbOf(again.dialog)).toBeHidden();

  await gotoApp(page, '/settings');
  await expect(page.locator('#ru-kb-status')).toContainText('Đã nhận ra');
  await page.getByRole('button', { name: 'Đặt lại: máy chưa có bàn phím Nga' }).click();
  await expect(page.locator('#ru-kb-status')).not.toContainText('Đã nhận ra');
  const third = await openWriting(page);
  await third.box.click();
  await expect(kbOf(third.dialog)).toBeVisible();
});

test('chế độ «Chỉ khi bấm nút»; gõ phiên âm Latin có bảng quy tắc', async ({ page }) => {
  await gotoApp(page, '/settings');
  await page
    .getByRole('group', { name: 'Bàn phím chữ Nga trên màn hình' })
    .getByRole('radio', { name: 'Chỉ khi bấm nút' })
    .check();
  const { dialog, box } = await openWriting(page);
  await box.click();
  await expect(kbOf(dialog)).toBeHidden();

  await dialog.getByRole('checkbox', { name: /Gõ Latin → Kirin/ }).check();
  await dialog.getByText('Bảng quy tắc').click();
  await expect(dialog.getByRole('definition').filter({ hasText: 'щ' })).toBeVisible();
  await box.click();
  await page.keyboard.type('shchi');
  await expect(box).toHaveValue('щи');
  // Gõ Latin không bị tính là «máy có bàn phím Nga».
  await gotoApp(page, '/settings');
  await expect(page.locator('#ru-kb-status')).not.toContainText('Đã nhận ra');
});

test('ô tìm từ điển: bàn phím chỉ mở khi bấm nút, gõ được tiếng Nga', async ({ page }) => {
  await gotoApp(page, '/dictionary');
  const box = page.getByLabel('Từ cần tìm');
  await box.click();
  const kb = kbOf(page.locator('main'));
  await expect(kb).toBeHidden();
  await page.getByRole('button', { name: 'Bàn phím Nga' }).click();
  await expect(kb).toBeVisible();
  for (const ch of ['к', 'о', 'т']) await kb.getByRole('button', { name: ch, exact: true }).click();
  await expect(box).toHaveValue('кот');
  await expect(page.getByRole('status')).toContainText('kết quả');
});
