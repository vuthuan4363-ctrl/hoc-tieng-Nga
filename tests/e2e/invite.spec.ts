import { hashCode } from '../../src/lib/access/invite';
import { TEST_CODES, testInvites } from './access';
import { expect, expectNoSeriousA11y, test } from './fixtures';

/** Màn hình mã mời: trình duyệt CHƯA nhập mã (danh sách mã thử, tests/e2e/access.ts). */
test.use({ unlocked: false });

const gate = (page: import('@playwright/test').Page) =>
  page.getByRole('heading', { name: 'Nhập mã mời' });

test('chưa có mã: mọi trang (kể cả admin) chỉ hiện màn hình mã mời, không tải bài học hay audio', async ({
  page,
}) => {
  const loaded: string[] = [];
  page.on('request', (r) => {
    if (/\/(data|audio)\//.test(r.url())) loaded.push(r.url());
  });
  for (const hash of ['#/', '#/unit/a0-01/vocab', '#/admin/review', '#/dictionary', '#/settings']) {
    await page.goto(`./${hash}`);
    await expect(gate(page)).toBeVisible();
    await expect(page.getByRole('navigation')).toHaveCount(0);
  }
  await page.waitForLoadState('networkidle');
  expect(loaded, 'Không tải dữ liệu bài học hay audio trước khi nhập mã').toEqual([]);
  expect(await page.evaluate(() => navigator.serviceWorker.getRegistrations())).toHaveLength(0);
  // Chưa cấu hình người liên hệ thì ẩn dòng «Chưa có mã?».
  await expect(page.getByText('Chưa có mã?')).toHaveCount(0);
  await expectNoSeriousA11y(page, 'invite-gate');
});

test('mã sai báo nhẹ nhàng; mã đúng vào học và lần sau vào thẳng', async ({ page }) => {
  await page.goto('./#/');
  const input = page.getByLabel('Mã mời');
  await expect(input).toBeFocused();
  await input.fill('NGA-2345-6789');
  await page.getByRole('button', { name: 'Vào học' }).click();
  await expect(page.getByRole('alert')).toContainText('Mã chưa đúng');
  await input.fill('abc');
  await page.getByRole('button', { name: 'Vào học' }).click();
  await expect(page.getByRole('alert')).toContainText('ví dụ NGA-7K3P-Q9WX');
  // Chữ thường, không gạch nối vẫn nhận.
  await input.fill(TEST_CODES.ok.toLowerCase().replace(/-/g, ' '));
  await page.getByRole('button', { name: 'Vào học' }).click();
  await expect(page.locator('main h1').first()).not.toHaveText('Nhập mã mời');
  await expect(page.getByRole('navigation').first()).toBeVisible();
  await page.goto('./#/unit/a0-01/vocab');
  await page.reload();
  await expect(page.locator('main h1').first()).toBeVisible();
  await expect(gate(page)).toHaveCount(0);
});

test('mã hết hạn, mã đã thu hồi: không vào được, có lời giải thích', async ({ page }) => {
  await page.goto('./#/');
  const input = page.getByLabel('Mã mời');
  await input.fill(TEST_CODES.expired);
  await page.getByRole('button', { name: 'Vào học' }).click();
  await expect(page.getByRole('alert')).toContainText('đã hết hạn');
  await input.fill(TEST_CODES.revoked);
  await page.getByRole('button', { name: 'Vào học' }).click();
  await expect(page.getByRole('alert')).toContainText('đã bị thu hồi');
  await expect(gate(page)).toBeVisible();
});

test('link mời tự điền mã và xoá mã khỏi thanh địa chỉ', async ({ page }) => {
  await page.goto(`./#/invite/${TEST_CODES.ok}`);
  await expect(page.getByLabel('Mã mời')).toHaveValue(TEST_CODES.ok);
  await expect(page).toHaveURL(/#\/$/);
  await page.getByRole('button', { name: 'Vào học' }).click();
  await expect(page.getByRole('navigation').first()).toBeVisible();
  // Đã có mã mà mở lại link mời: vào thẳng trang chủ.
  await page.goto(`./#/invite/${TEST_CODES.ok}`);
  await page.reload();
  await expect(page).toHaveURL(/#\/$/);
  await expect(gate(page)).toHaveCount(0);
});

test('mã trên máy bị thu hồi khi web cập nhật: phải nhập mã mới, tiến độ giữ nguyên', async ({
  page,
  context,
}) => {
  await page.goto(`./#/invite/${TEST_CODES.ok}`);
  await page.getByRole('button', { name: 'Vào học' }).click();
  await expect(page.getByRole('navigation').first()).toBeVisible();
  // Có tiến độ: chọn mục tiêu phút mỗi ngày trong Cài đặt (lưu ở IndexedDB).
  await page.goto('./#/settings');
  await page.getByRole('radio', { name: '60 phút' }).first().check();
  // Lần triển khai sau: mã này bị thu hồi, có thêm một mã mới.
  const f = structuredClone(await testInvites());
  f.codes[0]!.revoked = '2026-12-26';
  f.codes.push({
    id: 'itest04',
    hash: await hashCode('NEWCDDDD', f.salt, f.iterations),
    created: '2026-12-26',
  });
  await context.route('**/config/invites.json', (route) => route.fulfill({ json: f }));
  await page.reload();
  await expect(gate(page)).toBeVisible();
  await expect(page.getByRole('status')).toContainText('Tiến độ học vẫn còn nguyên');
  await page.getByLabel('Mã mời').fill(TEST_CODES.ok);
  await page.getByRole('button', { name: 'Vào học' }).click();
  await expect(page.getByRole('alert')).toContainText('đã bị thu hồi');
  await page.getByLabel('Mã mời').fill('NGA-NEWC-DDDD');
  await page.getByRole('button', { name: 'Vào học' }).click();
  await expect(page.getByRole('navigation').first()).toBeVisible();
  await page.goto('./#/settings');
  await expect(page.getByRole('radio', { name: '60 phút' }).first()).toBeChecked();
});

test('thử sai nhiều lần liên tiếp thì phải chờ', async ({ page }) => {
  await page.goto('./#/');
  const input = page.getByLabel('Mã mời');
  for (let i = 0; i < 5; i++) {
    await input.fill(`NGA-2345-678${'ABCDE'[i]}`);
    await page.getByRole('button', { name: 'Vào học' }).click();
    await expect(page.getByRole('alert')).toBeVisible();
  }
  await expect(page.getByText(/Thử lại sau \d+ giây/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Vào học' })).toBeDisabled();
  // Tải lại trang vẫn phải chờ.
  await page.reload();
  await expect(page.getByRole('button', { name: 'Vào học' })).toBeDisabled();
});

test('có địa chỉ liên hệ trong cấu hình thì hiện dòng «Chưa có mã?»', async ({ page, context }) => {
  await context.route('**/config/site.json', (route) =>
    route.fulfill({ json: { contact: 'quanly@example.org' } }),
  );
  await page.goto('./#/');
  await expect(page.getByText('Chưa có mã? Liên hệ người quản lý')).toBeVisible();
  await expect(page.getByRole('link', { name: 'quanly@example.org' })).toHaveAttribute(
    'href',
    'mailto:quanly@example.org',
  );
});
