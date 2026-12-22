/**
 * Trang chủ là trang mở đầu tiên nên phải nhẹ: «Từ của ngày» chỉ cần danh sách từ của cấp đang học,
 * không tải bảng dạng từ (morph.json, nặng nhất trong dữ liệu) và không tải từ điển của cấp chưa học.
 */
import { expect, gotoApp, test } from './fixtures';

test('trang chủ không tải bảng dạng từ, chỉ tải từ điển của cấp đang học', async ({ page }) => {
  const data: string[] = [];
  page.on('request', (r) => {
    const u = new URL(r.url());
    if (u.pathname.includes('/data/')) data.push(u.pathname.replace(/^.*\/data\//, ''));
  });
  await gotoApp(page, '/');
  await expect(page.getByText('Từ của ngày')).toBeVisible();
  expect(
    data.filter((p) => p.endsWith('morph.json')),
    'Trang chủ không cần bảng dạng từ',
  ).toEqual([]);
  // Người học mới: Unit kế tiếp ở A0, nên chỉ cần từ điển A0.
  expect(data.filter((p) => p.endsWith('dict.json'))).toEqual(['a0/dict.json']);
});
