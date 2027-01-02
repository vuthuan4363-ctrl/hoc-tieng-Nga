/** «Nghe tốc độ tự nhiên» (DECISIONS mục 77): khoá đến khi học xong từ của Unit, mở thì có lời và chỗ nuốt âm. */
import {
  expect,
  expectNoSeriousA11y,
  gotoApp,
  gotoUnitPart,
  markUnitsPassed,
  test,
} from './fixtures';

async function unlockUpTo(page: import('@playwright/test').Page, b1: number) {
  await gotoApp(page, '/');
  const units: { id: string; level: string }[] = [];
  for (const [level, n] of [
    ['a0', 6],
    ['a1', 24],
    ['a2', 24],
    ['b1', b1],
  ] as const)
    for (let i = 1; i <= n; i++)
      units.push({ id: `${level}-${String(i).padStart(2, '0')}`, level });
  await markUnitsPassed(page, units);
}

test('chưa học từ mới: bài nghe nhanh bị khoá, có lời giải thích và đường đến «Từ mới»', async ({
  page,
}) => {
  await unlockUpTo(page, 2);
  await gotoUnitPart(page, 'b1-03', 'listening');
  const box = page.getByTestId('natural-locked');
  await expect(box).toBeVisible();
  await expect(box).toContainText('Học xong phần «Từ mới»');
  await expect(page.getByTestId('natural-open')).toHaveCount(0);
  await expect(box.getByRole('link', { name: 'Học từ mới' })).toHaveAttribute(
    'href',
    /#\/unit\/b1-03\/vocab$/,
  );
  await expectNoSeriousA11y(page, 'natural-locked');
});

test('Unit đã đạt: nghe tốc độ tự nhiên, xem lời chuẩn và bảng nuốt âm, làm bài', async ({
  page,
}) => {
  await unlockUpTo(page, 2);
  await gotoUnitPart(page, 'b1-02', 'listening');
  const box = page.getByTestId('natural-open');
  await expect(box).toBeVisible();
  await expect(box.getByRole('button', { name: 'Nghe tốc độ tự nhiên' })).toBeVisible();
  await box.getByRole('button', { name: /Hiện lời/ }).click();
  await expect(box.getByText('Nghe thấy — viết chuẩn', { exact: true })).toBeVisible();
  await expect(box.getByText('«щас»')).toBeVisible();
  await box.getByRole('button', { name: /Bắt đầu/ }).click();
  await expect(page.locator('[data-exercise-id="b1-02.n01"]')).toBeVisible();
  await expectNoSeriousA11y(page, 'natural-open');
});
