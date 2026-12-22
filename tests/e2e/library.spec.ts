import { expect, expectNoSeriousA11y, gotoApp, markUnitsPassed, test } from './fixtures';

test('Thư viện đọc: truyện khoá vẫn đọc trước được, mở khi học xong Unit', async ({ page }) => {
  await gotoApp(page, '/library');
  const letter = page.getByRole('listitem').filter({ hasText: 'Thư gửi mẹ' });
  await expect(letter.getByText(/Nên đọc sau khi học xong Unit A1-18/)).toBeVisible();
  await markUnitsPassed(page, [{ id: 'a1-18', level: 'a1' }]);
  await page.reload();
  await expect(letter.getByText('Đọc được')).toBeVisible();
  await expect(letter.getByText(/Nên đọc sau/)).toHaveCount(0);
  await expectNoSeriousA11y(page, 'library');
});

test('Đọc truyện: nghe, bản dịch, tra từ, câu hỏi đọc hiểu, ghi «đã đọc»', async ({ page }) => {
  const audio: string[] = [];
  page.on('request', (r) => {
    const u = new URL(r.url());
    if (u.pathname.includes('/audio/')) audio.push(u.pathname);
  });
  await gotoApp(page, '/library/lib-pismo-mame');
  await expect(page.locator('main h1')).toContainText('Письмо́');
  await page.waitForLoadState('networkidle');
  await expectNoSeriousA11y(page, 'story');

  // Bản dịch ẩn/hiện.
  await expect(page.getByText('Mẹ yêu quý!')).toHaveCount(0);
  await page.getByRole('button', { name: 'Hiện bản dịch' }).click();
  await expect(page.getByText(/Mẹ yêu quý!/)).toBeVisible();

  // Nghe một đoạn: file audio của truyện, cùng origin, trong thư mục cấp A1.
  await page
    .getByRole('list', { name: 'Nội dung truyện' })
    .getByRole('listitem')
    .first()
    .getByRole('button')
    .first()
    .click();
  await expect.poll(() => audio.length).toBeGreaterThan(0);
  expect(audio.every((p) => p.includes('/audio/a1/') || p.includes('/audio/human/'))).toBe(true);

  // Bấm từ để tra.
  await page.locator('main ol button[lang="ru"]', { hasText: 'общежи' }).first().click();
  await expect(page.getByRole('dialog')).toContainText('ký túc xá');
  await page.keyboard.press('Escape');

  // Câu hỏi đọc hiểu: làm hết (đúng hay sai đều được) thì truyện thành «đã đọc».
  await page.getByRole('button', { name: 'Bắt đầu' }).click();
  const ex = page.locator('[data-exercise-type]');
  for (let i = 0; i < 5; i++) {
    await expect(ex).toBeVisible();
    const radio = ex.getByRole('radio');
    if (await radio.count()) await ex.locator('label').first().click();
    await page.getByRole('button', { name: 'Kiểm tra' }).click();
    await page.getByRole('button', { name: /^(Tiếp tục|Xem kết quả)$/ }).click();
  }
  await expect(page.getByText(/Điểm: \d+%/)).toBeVisible();
  await page.getByRole('button', { name: 'Xong' }).click();
  await gotoApp(page, '/library');
  await expect(
    page.getByRole('listitem').filter({ hasText: 'Thư gửi mẹ' }).getByText('Đã đọc'),
  ).toBeVisible();
});
