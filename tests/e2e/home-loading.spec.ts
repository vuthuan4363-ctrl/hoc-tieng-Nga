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

// catalog.json được mọi trang tải khi mở app. Danh sách file audio (lớn dần theo mỗi Unit) phải nằm ở
// data/<cấp>/files.json, chỉ tải khi người học bấm «Tải cấp … để học offline» (CI từng tụt Lighthouse vì điều này).
test('catalog.json nhẹ, không chứa danh sách audio; danh sách đầy đủ ở files.json của từng cấp', async ({
  page,
}) => {
  await gotoApp(page, '/');
  const { catalog, bytes, a0 } = await page.evaluate(async () => {
    const r = await fetch('./data/catalog.json');
    const text = await r.text();
    const f = await fetch('./data/a0/files.json');
    return { catalog: JSON.parse(text), bytes: text.length, a0: (await f.json()) as string[] };
  });
  expect(JSON.stringify(catalog.files)).not.toContain('audio/');
  expect(bytes).toBeLessThan(40_000);
  expect(a0.some((p) => p.startsWith('audio/a0/'))).toBe(true);
  expect(a0).toEqual(expect.arrayContaining(catalog.files.a0));
});
