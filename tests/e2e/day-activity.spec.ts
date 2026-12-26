/**
 * Ngày học chỉ được tính khi có hoạt động thật; «Lộ trình của bạn» ở trang chủ hiện đủ A0–C2.
 */
import { expect, gotoApp, test } from './fixtures';

const streak = (page: import('@playwright/test').Page) =>
  page.locator('header').getByTitle('Chuỗi ngày học');

test('mở bài, bấm «Bắt đầu học» rồi thoát: không tính là đã học, chuỗi vẫn 0', async ({ page }) => {
  await gotoApp(page, '/unit/a0-01/goals');
  await page.getByRole('button', { name: 'Bắt đầu học' }).click();
  await expect(page).toHaveURL(/\/unit\/a0-01\/vocab/);
  await gotoApp(page, '/');
  await expect(streak(page)).toContainText('0');
  await expect(page.getByText('Hôm nay, chưa học')).toHaveCount(1);
  await expect(page.getByText('Thứ Hai: đã học')).toHaveCount(0);
});

test('trả lời một câu là tính đã học, chuỗi thành 1', async ({ page }) => {
  await gotoApp(page, '/unit/a0-01/listening');
  await page.getByRole('button', { name: 'Bắt đầu' }).first().click();
  const dialog = page.getByRole('dialog');
  await dialog.locator('label:has(input[data-choice])').first().click();
  await dialog.getByRole('button', { name: 'Kiểm tra' }).click();
  await expect(dialog.getByRole('status')).toBeVisible();
  await gotoApp(page, '/');
  await expect(streak(page)).toContainText('1');
});

test('«Lộ trình của bạn» hiện đủ 7 cấp A0–C2; cấp chưa có nội dung ghi «đang được bổ sung»', async ({
  page,
}) => {
  await gotoApp(page, '/');
  const card = page
    .locator('section, article, div')
    .filter({
      has: page.getByRole('heading', { name: 'Lộ trình của bạn' }),
    })
    .last();
  const items = card.getByRole('listitem');
  await expect(items).toHaveCount(7);
  for (const lv of ['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'])
    await expect(card.getByText(`${lv}:`, { exact: false })).toHaveCount(1);
  for (const lv of ['C1', 'C2'])
    await expect(items.filter({ hasText: `${lv}:` })).toContainText('Nội dung đang được bổ sung');
});
