import { expect, expectNoSeriousA11y, gotoApp, test } from './fixtures';

test('thi thử A1: mở được từ Lộ trình, đủ 5 phần, không lỗi a11y nghiêm trọng', async ({
  page,
}) => {
  await gotoApp(page, '/learn');
  await page
    .getByRole('link', { name: /Thi thử/ })
    .first()
    .click();
  await expect(page).toHaveURL(/#\/exam\/a1/);
  await expect(page.locator('main h1')).toContainText('Элемента́рный');
  for (const t of ['Từ vựng – Ngữ pháp', 'Đọc', 'Nghe', 'Viết', 'Nói'])
    await expect(
      page.locator('main h2', { hasText: new RegExp(`^Phần \\d\\. ${t}$`) }),
    ).toBeVisible();
  await expect(page.getByText('chưa làm')).toHaveCount(5);
  await page.waitForLoadState('networkidle');
  await expectNoSeriousA11y(page, 'exam');

  // Phần chấm tự động mở màn hình bài tập.
  await page.getByRole('button', { name: 'Bắt đầu' }).first().click();
  await expect(page.locator('[data-exercise-type]').first()).toBeVisible();
});

test('thi thử A1: phần nói tự chấm và lưu điểm', async ({ page }) => {
  await gotoApp(page, '/exam/a1/speaking');
  await expect(page.locator('main h1')).toContainText('Phần nói');
  await page.getByRole('button', { name: 'Xem câu trả lời mẫu' }).first().click();
  await expect(page.getByRole('heading', { name: 'Câu trả lời mẫu' })).toBeVisible();
  await page.waitForLoadState('networkidle');
  await expectNoSeriousA11y(page, 'exam-speaking');
  for (const box of await page.getByRole('checkbox').all()) await box.check();
  await page.getByRole('button', { name: 'Lưu kết quả phần nói' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Đã lưu 100%' })).toBeVisible();
  await page.getByRole('link', { name: 'Về bài thi thử' }).click();
  await expect(page.getByText('100% · đạt')).toBeVisible();
  await expect(page.getByText('chưa làm')).toHaveCount(4);
});
