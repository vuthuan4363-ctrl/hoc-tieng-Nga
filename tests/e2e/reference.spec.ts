import { expect, expectNoSeriousA11y, gotoApp, test } from './fixtures';

test('bảng tra nhanh: chọn cấp A2 hiện bảng đuôi tính từ', async ({ page }) => {
  await gotoApp(page, '/reference');
  await expect(page.getByRole('heading', { name: 'Đuôi 6 cách của danh từ' })).toBeVisible();
  await page.getByRole('radio', { name: 'A2' }).click();
  await expect(page.getByRole('heading', { name: 'Đuôi tính từ theo cách (số ít)' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Đuôi 6 cách của danh từ' })).toHaveCount(0);
  await expectNoSeriousA11y(page, 'reference-a2');
});

test('bảng tra nhanh: bấm mục lục, tiêu đề mục không bị thanh trên che', async ({ page }) => {
  await gotoApp(page, '/reference');
  await page.getByRole('radio', { name: 'A2' }).click();
  const toc = page.getByRole('navigation', { name: 'Mục lục bảng tra' });
  await toc.getByRole('link', { name: 'Cặp thể động từ A1–A2' }).click();
  const heading = page.getByRole('heading', { name: 'Cặp thể động từ A1–A2' });
  await expect(heading).toBeFocused();
  await expect(page.getByRole('cell', { name: 'говори́ть' })).toBeVisible();
  // Tiêu đề phải nằm dưới mép dưới của thanh trên dính (không bị che).
  const headerBottom = await page
    .locator('header')
    .first()
    .evaluate((h) => h.getBoundingClientRect().bottom);
  const top = await heading.evaluate((h) => h.getBoundingClientRect().top);
  expect(top).toBeGreaterThanOrEqual(headerBottom);
});
