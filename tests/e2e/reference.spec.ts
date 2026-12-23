import { expect, expectNoSeriousA11y, gotoApp, test } from './fixtures';

test('bảng tra nhanh: chọn cấp A2 hiện bảng đuôi tính từ', async ({ page }) => {
  await gotoApp(page, '/reference');
  await expect(page.getByRole('heading', { name: 'Đuôi 6 cách của danh từ' })).toBeVisible();
  await page.getByRole('radio', { name: 'A2' }).click();
  await expect(page.getByRole('heading', { name: 'Đuôi tính từ theo cách (số ít)' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Đuôi 6 cách của danh từ' })).toHaveCount(0);
  await expectNoSeriousA11y(page, 'reference-a2');
});
