import { expect, expectNoSeriousA11y, gotoApp, test } from './fixtures';

test('từ điển chưa gõ: duyệt theo cấp và chủ điểm; máy tính xếp lưới nhiều cột', async ({
  page,
}, info) => {
  await gotoApp(page, '/dictionary');
  await expect(page.getByRole('heading', { name: 'Duyệt theo cấp và chủ điểm' })).toBeVisible();
  await page.getByRole('radio', { name: 'A0' }).click();
  const topics = page.getByRole('list', { name: 'Chủ điểm cấp A0' });
  // 6 Unit A0 và nhóm từ bổ sung của cấp.
  await expect(topics.getByRole('listitem')).toHaveCount(7);
  await expect(topics.getByRole('button', { name: /Từ bổ sung A0/ })).toBeVisible();
  await expectNoSeriousA11y(page, 'dictionary-browse');
  await topics.getByRole('button', { name: /Unit 1 · Chữ quen và chữ lạ/ }).click();
  const words = page.getByRole('list', { name: /Unit 1 · Chữ quen và chữ lạ/ });
  await expect(words.getByRole('listitem').first()).toBeVisible();
  // Máy tính: ít nhất 2 thẻ nằm cùng một hàng.
  const boxes = await words
    .getByRole('listitem')
    .evaluateAll((els) => els.slice(0, 3).map((e) => Math.round(e.getBoundingClientRect().top)));
  if (info.project.name.startsWith('desktop')) expect(boxes[0]).toBe(boxes[1]);
  else expect(boxes[1]).toBeGreaterThan(boxes[0]!);
  // Mở chi tiết: thẻ đó chiếm trọn một hàng.
  await words.getByRole('button').first().click();
  const first = words.getByRole('listitem').first();
  const w = await first.evaluate((e) => e.getBoundingClientRect().width);
  const full = await words.evaluate((e) => e.getBoundingClientRect().width);
  expect(Math.abs(w - full)).toBeLessThan(2);
  await page.getByRole('button', { name: /Tất cả chủ điểm A0/ }).click();
  await expect(topics).toBeVisible();
});

test('từ điển: danh từ có bảng 6 cách, mở ra xem được', async ({ page }) => {
  await gotoApp(page, '/dictionary');
  await page.getByLabel('Từ cần tìm').fill('сестра');
  const item = page.getByRole('listitem').filter({ hasText: 'сестра́' }).first();
  await item.getByRole('button').first().click();
  const table = item.getByRole('group').or(item.locator('details'));
  await item.getByText('Bảng 6 cách').click();
  await expect(table.getByRole('cell', { name: 'сестёр' }).first()).toBeVisible();
  await expect(table.getByRole('columnheader', { name: 'Số nhiều' })).toBeVisible();
  await expectNoSeriousA11y(page, 'dictionary-cases');
});
