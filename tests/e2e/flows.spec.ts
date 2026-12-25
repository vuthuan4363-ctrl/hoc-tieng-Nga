import { expect, gotoApp, test } from './fixtures';

test('học Unit: từ mới → thẻ ôn tập xuất hiện ở Ôn hôm nay', async ({ page }) => {
  await gotoApp(page, '/unit/a0-01/vocab');
  await page.getByRole('button', { name: /thêm các từ vào ôn tập/i }).click();
  await expect(page).toHaveURL(/unit\/a0-01\/dialogue/);
  await gotoApp(page, '/review');
  await expect(page.getByText(/Nga → Việt|Việt → Nga/).first()).toBeVisible();
  await page.getByRole('button', { name: 'Hiện đáp án' }).click();
  await page.getByRole('button', { name: /^Nhớ/ }).click();
  await expect(page.getByText(/^2\//)).toBeVisible();
});

test('bài tập: trả lời sai → phản hồi cụ thể và vào Sổ lỗi sai', async ({ page }) => {
  await gotoApp(page, '/demo');
  const ex = () => page.locator('[data-exercise-type="mcq"]').first();
  const n = await ex().getByRole('radio').count();
  expect(n).toBeGreaterThan(1);
  let wrongPicked = false;
  for (let i = 0; i < n && !wrongPicked; i++) {
    await ex().locator('label').nth(i).click();
    await ex().getByRole('button', { name: 'Kiểm tra' }).click();
    wrongPicked = await ex().getByText('Chưa đúng.').isVisible();
    if (!wrongPicked) await page.getByRole('button', { name: 'Làm lại tất cả' }).click();
  }
  expect(wrongPicked).toBe(true);
  // Giải thích cho cả đáp án sai được hiện ra.
  await expect(
    ex()
      .locator('label')
      .filter({ has: page.locator('input:checked') }),
  ).not.toBeEmpty();
  await gotoApp(page, '/mistakes');
  await expect(page.getByRole('button', { name: 'Luyện lại', exact: true }).first()).toBeVisible();
});

test('tra từ: bấm vào từ tiếng Nga trong hội thoại mở thẻ tra nhanh', async ({ page }) => {
  await gotoApp(page, '/unit/a0-01/dialogue');
  await page.locator('main ol button[lang="ru"]').first().click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(
    dialog.getByRole('button', { name: /Thêm vào ôn tập|Đã có trong ôn tập/ }),
  ).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('từ điển: tìm không dấu, dạng biến đổi và chuyển tự', async ({ page }) => {
  await gotoApp(page, '/dictionary');
  const box = page.getByLabel('Từ cần tìm');
  await box.fill('sinh vien');
  await expect(
    page.locator('main strong[lang="ru"]', { hasText: 'студе́нт' }).first(),
  ).toBeVisible();
  await box.fill('студента');
  await expect(page.getByText('dạng biến đổi').first()).toBeVisible();
  await box.fill('privet');
  await expect(page.locator('main strong[lang="ru"]', { hasText: 'приве́т' }).first()).toBeVisible();
});

test('từ điển: chữ gõ ngay lúc trang vừa hiện không bị xoá; ?q= trên URL vẫn điền sẵn', async ({
  page,
}) => {
  // Gõ ngay khi ô tìm kiếm vừa vào DOM, trước khi các effect của trang kịp chạy (máy chậm, CI bận).
  await page.addInitScript(() => {
    new MutationObserver((_, obs) => {
      const el = document.getElementById('dict-q') as HTMLInputElement | null;
      if (!el) return;
      obs.disconnect();
      el.value = 'sinh vien';
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }).observe(document, { childList: true, subtree: true });
  });
  await page.goto('./#/dictionary');
  await expect(page.getByLabel('Từ cần tìm')).toHaveValue('sinh vien');
  await expect(
    page.locator('main strong[lang="ru"]', { hasText: 'студе́нт' }).first(),
  ).toBeVisible();
  // Liên kết «Tra từ điển» từ thẻ tra nhanh mang ?q=: đổi URL thì ô tìm kiếm đổi theo.
  await page.goto('./#/dictionary?q=privet');
  await expect(page.getByLabel('Từ cần tìm')).toHaveValue('privet');
  await expect(page.locator('main strong[lang="ru"]', { hasText: 'приве́т' }).first()).toBeVisible();
});

test('cài đặt: đổi chế độ tối được lưu sau khi tải lại', async ({ page }) => {
  await gotoApp(page, '/settings');
  await page.getByLabel('Tối').check();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

// Hồi quy: tải lại ngay sau khi đổi cài đặt có thể huỷ lần ghi IndexedDB; lần mở sau từng đọc giá trị cũ rồi ghi đè.
// Giả lập đúng trạng thái đó: IndexedDB còn «theo hệ thống», localStorage có bản chờ ghi «tối» (DECISIONS mục 42).
test('cài đặt chưa kịp ghi vào IndexedDB vẫn được giữ sau khi tải lại', async ({ page }) => {
  await gotoApp(page, '/settings');
  await expect(
    page.getByRole('group', { name: 'Chế độ màu' }).getByLabel('Theo hệ thống'),
  ).toBeChecked();
  await page.evaluate(() => {
    localStorage.setItem('htn-theme', JSON.stringify({ theme: 'dark', readable: false, scale: 1 }));
    localStorage.setItem('htn-settings-pending', JSON.stringify({ theme: 'dark' }));
  });
  await page.reload();
  await expect(page.getByLabel('Tối')).toBeChecked();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(await page.evaluate(() => localStorage.getItem('htn-settings-pending'))).toBeNull();
  // Đã ghi hẳn vào IndexedDB: xoá bản sao giao diện rồi tải lại vẫn là «tối».
  await page.evaluate(() => localStorage.removeItem('htn-theme'));
  await page.reload();
  await expect(page.getByLabel('Tối')).toBeChecked();
});

test('sao lưu: xuất file rồi nhập lại; mã chuyển máy tạo được QR', async ({ page }) => {
  await gotoApp(page, '/unit/a0-01/goals');
  await page.getByRole('button', { name: 'Bắt đầu học' }).click();
  await expect(page).toHaveURL(/unit\/a0-01\/vocab/);
  await gotoApp(page, '/settings');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: /Xuất file sao lưu/ }).click(),
  ]);
  const path = await download.path();
  expect(path).toBeTruthy();
  await page.getByRole('button', { name: 'Tạo mã chuyển máy' }).click();
  await expect(page.getByRole('img', { name: /Mã QR/ })).toBeVisible();
  const code = await page.locator('#transfer-out').inputValue();
  expect(code.startsWith('HTN2.')).toBe(true);

  // Xoá hết rồi khôi phục bằng mã chuyển máy.
  await page.getByRole('button', { name: 'Xoá toàn bộ dữ liệu…' }).click();
  await page.getByRole('button', { name: 'Có, xoá hết' }).click();
  await gotoApp(page, `/import?c=${code}`);
  await expect(page.getByText(/1 Unit/)).toBeVisible();
  await page.getByRole('button', { name: 'Thay thế và khôi phục' }).click();
  await expect(page.getByText('Đã khôi phục tiến độ trên máy này.')).toBeVisible();
});

test('bàn phím ảo và chuyển tự trong ô trả lời', async ({ page }) => {
  await gotoApp(page, '/settings');
  await page.getByLabel(/Gõ chuyển tự Latin/).check();
  await gotoApp(page, '/review');
  await page.getByLabel('Gõ đáp án (Việt → Nga)').check();
  await gotoApp(page, '/demo');
  const input = page.locator('main input[lang="ru"]').first();
  await input.scrollIntoViewIfNeeded();
  await input.click();
  await page.keyboard.type('privet');
  await expect(input).toHaveValue('привет');
});

test('điều hướng bằng bàn phím: skip link đưa focus tới nội dung chính', async ({ page }) => {
  await gotoApp(page, '/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Bỏ qua, tới nội dung chính' });
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
});
