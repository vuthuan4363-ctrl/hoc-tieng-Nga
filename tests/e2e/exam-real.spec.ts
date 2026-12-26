import { expect, expectNoSeriousA11y, gotoApp, test } from './fixtures';

test('thi thử A2: đủ 5 phần, mở từ trang Học', async ({ page }) => {
  await gotoApp(page, '/exam/a2');
  await expect(page.locator('main h1')).toContainText('Ба́зовый');
  for (const t of ['Từ vựng – Ngữ pháp', 'Đọc', 'Nghe', 'Viết', 'Nói'])
    await expect(
      page.locator('main h2', { hasText: new RegExp(`^Phần \\d\\. ${t}$`) }),
    ).toBeVisible();
  // «Thi như thật» là tuỳ chọn, mặc định tắt.
  await expect(page.getByRole('checkbox', { name: /Thi như thật/ })).not.toBeChecked();
});

test('thi như thật: không hiện đáp án khi đang làm, nộp từng phần, kết quả và ôn tập', async ({
  page,
}) => {
  await gotoApp(page, '/exam/a2');
  await page.getByRole('checkbox', { name: /Thi như thật/ }).check();
  await expect(page).toHaveURL(/#\/exam\/a2\/real$/);
  await expect(page.getByRole('heading', { name: 'Thi như thật: cách làm' })).toBeVisible();
  await page.waitForLoadState('networkidle');
  await expectNoSeriousA11y(page, 'exam-real-intro');

  await page.getByRole('button', { name: 'Bắt đầu phần 1' }).click();
  await expect(page.getByRole('heading', { name: 'Phần 1. Từ vựng – Ngữ pháp' })).toBeFocused();
  await page.getByRole('button', { name: 'Bắt đầu phần 1' }).click();

  // Đồng hồ hiện, ẩn được.
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByTestId('exam-clock')).toContainText('Đã làm');
  await dialog.getByRole('button', { name: 'Ẩn đồng hồ' }).click();
  await expect(dialog.getByText('Đồng hồ đang ẩn')).toBeVisible();
  await dialog.getByRole('button', { name: 'Hiện đồng hồ' }).click();

  // Trả lời câu 1: sang ngay câu 2, không có thẻ đúng/sai.
  await expect(dialog.getByText('Câu 1/69')).toBeVisible();
  await dialog.locator('label:has(input[data-choice])').first().click();
  await dialog.getByRole('button', { name: 'Lưu, sang câu sau' }).click();
  await expect(dialog.getByText('Câu 2/69')).toBeVisible();
  await expect(dialog.getByText(/Chính xác!|Chưa đúng\./)).toHaveCount(0);
  await page.waitForTimeout(300);
  await expectNoSeriousA11y(page, 'exam-real-runner');

  // Tạm dừng rồi làm tiếp: giữ câu đang làm.
  await dialog.getByRole('button', { name: 'Tạm dừng' }).click();
  await expect(page.getByText('Đang tạm dừng ở câu 2/69.')).toBeVisible();
  await page.getByRole('button', { name: 'Làm tiếp' }).click();
  await expect(dialog.getByText('Câu 2/69')).toBeVisible();

  // Nộp sớm: hỏi lại, câu chưa làm tính sai.
  await dialog.getByRole('button', { name: 'Nộp phần này' }).click();
  await expect(dialog.getByText('Còn 68 câu chưa trả lời, sẽ tính là sai.')).toBeVisible();
  await dialog.getByRole('button', { name: 'Nộp phần', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Phần 1. Từ vựng – Ngữ pháp: đã nộp' }),
  ).toBeVisible();
  await expect(page.getByRole('heading', { name: /Đáp án và giải thích/ })).toBeVisible();
  await expect(page.getByText('(chưa trả lời)').first()).toBeVisible();
  await page.waitForLoadState('networkidle');
  await expectNoSeriousA11y(page, 'exam-real-review');

  // Ba phần sau: nộp ngay.
  for (const [n, title] of [
    [2, 'Đọc'],
    [3, 'Nghe'],
    [4, 'Viết'],
  ] as const) {
    await page.getByRole('button', { name: `Sang phần ${n}: ${title}` }).click();
    await page.getByRole('button', { name: `Bắt đầu phần ${n}` }).click();
    await dialog.getByRole('button', { name: 'Nộp phần này' }).click();
    await dialog.getByRole('button', { name: 'Nộp phần', exact: true }).click();
    await expect(page.getByRole('heading', { name: `Phần ${n}. ${title}: đã nộp` })).toBeVisible();
  }

  // Phần nói: tự chấm đủ tiêu chí rồi nộp → trang kết quả.
  await page.getByRole('button', { name: 'Sang phần 5: Nói' }).click();
  await expect(page.getByRole('heading', { name: 'Phần 5. Nói' })).toBeVisible();
  for (const box of await page.locator('fieldset input[type=checkbox]').all()) await box.check();
  await page.getByRole('button', { name: 'Nộp phần nói và xem kết quả' }).click();
  await expect(page.getByRole('heading', { name: 'Kết quả thi như thật' })).toBeFocused();
  await expect(page.getByText('Đạt 1/5 phần. Mỗi phần cần từ 66%.')).toBeVisible();

  // Câu sai gom theo điểm ngữ pháp, có tên điểm và liên kết về Unit.
  await expect(page.getByRole('heading', { name: 'Câu sai theo điểm ngữ pháp' })).toBeVisible();
  await expect(page.locator('a[href*="#/unit/a2-"][href$="/grammar"]').first()).toBeVisible();
  await page.waitForLoadState('networkidle');
  await expectNoSeriousA11y(page, 'exam-real-results');
  await page.getByRole('button', { name: /^Đưa tất cả \d+ câu vào ôn tập$/ }).click();
  await expect(page.getByText('Đã đưa vào ôn tập').first()).toBeVisible();

  // Lịch sử thi ở trang bài thi thử; điểm cao nhất của phần nói đã lưu.
  await page.getByRole('link', { name: 'Về trang bài thi thử' }).click();
  await expect(page.getByRole('heading', { name: 'Các lần thi như thật' })).toBeVisible();
  await expect(page.getByText('Đạt 1/5 phần', { exact: true })).toBeVisible();
  await expect(page.getByText('100% · đạt')).toBeVisible();

  // Câu sai đã vào Sổ lỗi sai.
  await gotoApp(page, '/mistakes');
  await expect(page.getByRole('button', { name: /Luyện lại/ }).first()).toBeVisible();
});

test('thi như thật A1: đề không có điểm ngữ pháp thì gom câu sai theo phần', async ({ page }) => {
  await gotoApp(page, '/exam/a1/real');
  await page.getByRole('button', { name: 'Bắt đầu phần 1' }).click();
  const dialog = page.getByRole('dialog');
  for (let n = 1; n <= 4; n++) {
    await page.getByRole('button', { name: `Bắt đầu phần ${n}` }).click();
    await dialog.getByRole('button', { name: 'Nộp phần này' }).click();
    await dialog.getByRole('button', { name: 'Nộp phần', exact: true }).click();
    await expect(page.getByRole('heading', { name: /: đã nộp$/ })).toBeVisible();
    await page.getByRole('button', { name: /^Sang phần \d/ }).click();
  }
  await page.getByRole('button', { name: 'Nộp phần nói và xem kết quả' }).click();
  await expect(page.getByText('Đạt 0/5 phần. Mỗi phần cần từ 66%.')).toBeVisible();
  await expect(page.locator('main h3', { hasText: 'Từ vựng – Ngữ pháp' })).toBeVisible();
  await expect(page.locator('main h3', { hasText: 'Đọc' })).toBeVisible();
});
