import { expect, expectNoSeriousA11y, gotoApp, test } from './fixtures';

test('nối cặp, đánh trọng âm, sắp xếp đoạn: chọn sai có giải thích cụ thể', async ({ page }) => {
  await gotoApp(page, '/demo');

  // Nối cặp: «Привет!» nối nhầm với «Cảm ơn!» → nói nghĩa đúng và «Cảm ơn!» đi với từ nào.
  const match = page.locator('[data-exercise-type="match"]').first();
  await match.locator('button[lang="ru"]', { hasText: /^Прив/ }).click();
  await match.getByRole('button', { name: 'Cảm ơn!', exact: true }).click();
  await expect(
    match.getByText('«Привет!» là «Chào! (thân mật)», không phải «Cảm ơn!».'),
  ).toBeVisible();
  await expect(match.getByText(/«Cảm ơn!» đi với «Спасибо!»/)).toBeVisible();
  await expect(match.getByText('Chưa đúng, thử lại.')).toHaveCount(0);
  // Cuộn về đầu trang để axe không tính các nút đang nằm khuất dưới thanh đầu trang cố định.
  await page.evaluate(() => window.scrollTo(0, 0));
  await expectNoSeriousA11y(page, 'match-wrong-explained');

  // Đánh trọng âm: bấm âm tiết đầu của «хорошо́».
  const stress = page.locator('[data-exercise-type="stress"]').first();
  await stress
    .getByRole('group', { name: /хорошо/ })
    .getByRole('button')
    .first()
    .click();
  await expect(stress.getByText('Chưa đúng → хорошо́')).toBeVisible();

  // Sắp xếp đoạn: kiểm tra ngay thứ tự đã xáo → mỗi câu sai chỗ có một câu giải thích.
  const para = page.locator('[data-exercise-type="order-paragraph"]').first();
  await para.getByRole('button', { name: 'Kiểm tra' }).click();
  await expect(para.getByText(/bạn xếp .*, đúng ra là câu/).first()).toBeVisible();
});
