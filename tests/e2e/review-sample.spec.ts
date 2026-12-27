/** Chế độ «Duyệt mẫu» ở #/admin/review (PLAN-B1 mục 8.3). */
import { readFileSync } from 'node:fs';
import { expect, expectNoSeriousA11y, gotoApp, test } from './fixtures';

test('Duyệt mẫu: đánh dấu câu đúng và câu có lỗi, xuất kết quả', async ({ page }) => {
  await gotoApp(page, '/admin/review');
  await page.getByLabel('Tên người duyệt (ghi vào trường reviewer)').fill('Người thử');
  await page.getByRole('radio', { name: /Duyệt mẫu/ }).click();
  const block = page.getByLabel('Khối');
  await expect(block).toBeVisible();
  await expect(page.getByRole('status').filter({ hasText: 'Đã đọc 0/' })).toBeVisible();
  await expectNoSeriousA11y(page, 'duyệt mẫu');

  const rows = page.locator('main ul li');
  const first = rows.first();
  const firstText = await first.locator('[lang="ru"]').textContent();
  await first.getByRole('button', { name: 'Câu đúng' }).click();
  // «Chỉ hiện câu chưa đọc»: câu vừa đọc rời danh sách.
  await expect(page.locator('main ul li [lang="ru"]').first()).not.toHaveText(firstText!);
  await expect(page.getByRole('status').filter({ hasText: 'Đã đọc 1/' })).toBeVisible();

  const second = rows.first();
  await second.getByText('Sai trọng âm').click();
  // Có lỗi thì phải ghi câu đúng vào ghi chú.
  await expect(second.getByRole('button', { name: 'Lưu lỗi' })).toBeDisabled();
  await second.getByLabel('Ghi chú (câu đúng nên viết thế nào)').fill('trọng âm ở âm tiết đầu');
  await second.getByRole('button', { name: 'Lưu lỗi' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'lỗi nặng 1' })).toBeVisible();

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: /Xuất file duyệt \(2\)/ }).click(),
  ]);
  const data = JSON.parse(readFileSync((await download.path())!, 'utf8')) as {
    sample: { results: { errors: string[]; note: string; reviewer: string }[] };
  };
  expect(data.sample.results).toHaveLength(2);
  expect(data.sample.results.map((r) => r.errors.join())).toEqual(['', 'stress']);
  expect(data.sample.results[1]!.reviewer).toBe('Người thử');
});
