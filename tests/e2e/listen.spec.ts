import { expect, expectNoSeriousA11y, gotoApp, markUnitsPassed, test } from './fixtures';

test('Nghe liên tục: chưa học gì thì mời vào lộ trình', async ({ page }) => {
  await gotoApp(page, '/listen');
  await expect(page.getByText('Chưa có bài nào để nghe')).toBeVisible();
});

test('Nghe liên tục: phát nối tiếp các câu hội thoại của bài đã học', async ({ page }) => {
  await gotoApp(page, '/');
  await markUnitsPassed(page, [{ id: 'a0-01', level: 'a0' }]);
  const audio: string[] = [];
  page.on('request', (r) => {
    const u = new URL(r.url());
    if (u.pathname.includes('/audio/')) audio.push(u.pathname);
  });
  await gotoApp(page, '/listen');
  await expect(page.getByRole('checkbox', { name: /A0-01/ })).toBeChecked();
  await expect(page.getByText(/^1\/\d+ · A0-01/)).toBeVisible();
  await expectNoSeriousA11y(page, 'listen');
  await page.getByRole('button', { name: 'Phát' }).click();
  await expect(page.getByRole('button', { name: 'Tạm dừng' })).toBeVisible();
  // Phát hết câu 1 thì tự sang câu 2, câu 3.
  await expect(page.getByText(/^3\/\d+ · A0-01/)).toBeVisible({ timeout: 30_000 });
  expect(new Set(audio).size).toBeGreaterThanOrEqual(2);
  expect(audio.every((p) => p.includes('/audio/a0/') || p.includes('/audio/human/'))).toBe(true);
  await page.getByRole('button', { name: 'Tạm dừng' }).click();
  await expect(page.getByRole('button', { name: 'Phát' })).toBeVisible();
  // Đổi sang từ mới: danh sách mới, về câu đầu.
  await page.getByLabel('Từ mới', { exact: true }).check();
  await expect(page.getByText(/^1\/\d+ · A0-01/)).toBeVisible();
  await page.getByRole('button', { name: 'Câu sau' }).click();
  await expect(page.getByText(/^2\/\d+ · A0-01/)).toBeVisible();
});
