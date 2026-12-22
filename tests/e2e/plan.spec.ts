import { expect, expectNoSeriousA11y, gotoApp, test } from './fixtures';

test('học viên mới: mục đích → tự đánh giá → test xếp lớp → mục tiêu → lộ trình → hôm nay', async ({
  page,
}) => {
  await gotoApp(page, '/');
  // Chưa có lộ trình: thẻ bài tiếp theo đứng đầu, lời mời lập lộ trình ngay sau.
  await page.locator('main a[href="#/start"]').click();
  await expect(page).toHaveURL(/#\/start$/);
  await page.getByLabel(/Du học Nga/).check();
  await expectNoSeriousA11y(page, 'start-1');
  await page.getByRole('button', { name: 'Tiếp tục' }).click();
  await page.getByLabel(/Tôi đã học một ít/).check();
  await page.getByRole('button', { name: 'Tiếp tục' }).click();
  await page.getByRole('button', { name: 'Làm bài test' }).click();
  // Bước 3 đã giới thiệu bài test: vào thẳng câu đầu tiên, không có màn giới thiệu thứ hai.
  await expect(page).toHaveURL(/#\/placement\?start=1$/);
  await expect(page.getByText(/^Câu 1 ·/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Bắt đầu test' })).toHaveCount(0);
  await expectNoSeriousA11y(page, 'placement-question');
  // Trả lời đến khi bài tự dừng (tối đa 30 câu).
  for (let i = 0; i < 31; i++) {
    const next = page.getByRole('button', { name: 'Câu tiếp theo' });
    if (!(await next.isVisible())) break;
    await page.locator('form input[type="radio"]').first().check();
    await next.click();
  }
  await expect(page.getByRole('heading', { name: 'Kết quả xếp lớp' })).toBeVisible();
  await expectNoSeriousA11y(page, 'placement-result');
  await page.getByRole('button', { name: 'Đặt mục tiêu' }).click();
  await expect(page).toHaveURL(/#\/goal$/);
  // Chọn thời hạn rất ngắn với ít phút → chưa khả thi, có phương án; áp dụng phương án đầu.
  await page.getByRole('radio', { name: '1 tháng' }).click();
  await page.getByRole('radio', { name: '15 phút' }).click();
  await page.getByRole('radio', { name: '1', exact: true }).click();
  const status = page.getByRole('status');
  await expect(status).toContainText('chưa khả thi');
  await expectNoSeriousA11y(page, 'goal-infeasible');
  await status.getByRole('button').first().click();
  await expect(status).toContainText('Mục tiêu khả thi');
  await page.getByRole('button', { name: 'Tạo lộ trình' }).click();
  await expect(page).toHaveURL(/#\/path$/);
  await expect(page.getByRole('heading', { name: /Mục tiêu của bạn/ })).toBeVisible();
  await expect(page.locator('[aria-current="step"]')).toContainText('tuần này');
  await page.getByRole('radio', { name: 'Theo tháng' }).click();
  await expect(page.getByText(/^Tháng \d+\/\d{4}$/).first()).toBeVisible();
  await expectNoSeriousA11y(page, 'path-with-plan');
  await gotoApp(page, '/');
  await expect(page.getByText(/Hôm nay học gì · \d+ phút/)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Bắt đầu', exact: true }).first()).toBeVisible();
});

test('chưa biết chữ Kirin: bỏ qua test, xếp thẳng A0; tạm nghỉ dời lộ trình', async ({ page }) => {
  await gotoApp(page, '/start');
  await page.getByLabel(/Giao tiếp, du lịch/).check();
  await page.getByRole('button', { name: 'Tiếp tục' }).click();
  await page.getByLabel(/Tôi chưa biết chữ Kirin/).check();
  await page.getByRole('button', { name: 'Tiếp tục' }).click();
  await expect(page).toHaveURL(/#\/goal$/);
  await expect(page.getByText('Bạn tự chọn cấp A0.')).toBeVisible();
  await expect(page.getByRole('status')).toContainText('Mục tiêu khả thi');
  await page.getByRole('button', { name: 'Tạo lộ trình' }).click();
  await expect(page).toHaveURL(/#\/path$/);
  const end = await page.getByText(/lộ trình \d+ tuần/).textContent();
  await page.getByRole('button', { name: 'Tạm nghỉ' }).click();
  await page.getByRole('button', { name: 'Tạm nghỉ và dời lộ trình' }).click();
  await expect(page.getByText('Tạm nghỉ', { exact: true }).first()).toBeVisible();
  await expect(page.getByText(/lộ trình \d+ tuần/)).not.toHaveText(end ?? '');
});
