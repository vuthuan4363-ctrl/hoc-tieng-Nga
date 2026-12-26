/**
 * Mã mời ký số và trang quản lý #/admin/invites (DECISIONS mục 63). Chạy ở 375px và 1280px.
 * Trình duyệt bắt đầu CHƯA có mã; khoá quản lý là khoá riêng của test (tests/e2e/access.ts).
 */
import type { Page } from '@playwright/test';
import { addMonths, todayVN } from '../../src/lib/access/token';
import { TEST_ADMIN_SECRET, TEST_CODES, testToken } from './access';
import { expect, expectNoSeriousA11y, test } from './fixtures';

test.use({ unlocked: false });

const gate = (page: Page) => page.getByRole('heading', { name: 'Nhập mã mời' });

const fmt = (d: string) => d.split('-').reverse().join('/');

/** Vào app bằng mã cũ của test (người quản lý cũng là học viên), rồi mở trang quản lý. */
async function openAdmin(page: Page) {
  await page.goto(`./#/invite/${TEST_CODES.ok}`);
  await page.getByRole('button', { name: 'Vào học' }).click();
  await expect(page.getByRole('navigation').first()).toBeVisible();
  await page.goto('./#/admin/invites');
  await expect(page.getByRole('heading', { name: 'Quản lý mã mời' })).toBeVisible();
}

async function unlockAdmin(page: Page) {
  await page.getByLabel('Khoá quản lý', { exact: true }).fill(TEST_ADMIN_SECRET);
  await page.getByRole('button', { name: 'Mở khoá' }).click();
  await expect(page.getByRole('heading', { name: 'Tạo mã' })).toBeVisible();
}

/** Đổi sang người học: bỏ mã trên trình duyệt này rồi mở link mời. */
async function asLearner(page: Page, link: string) {
  await page.evaluate(() => localStorage.removeItem('htn-access'));
  await page.goto('./robots.txt');
  await page.goto(link);
  await expect(gate(page)).toBeVisible();
  await page.getByRole('button', { name: 'Vào học' }).click();
}

test('trang quản lý bị khoá khi chưa nhập khoá quản lý; khoá sai bị từ chối', async ({ page }) => {
  await openAdmin(page);
  await expect(page.getByRole('heading', { name: 'Nhập khoá quản lý' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Tạo mã' })).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'Danh sách mã mời' })).toHaveCount(0);
  await page.getByLabel('Khoá quản lý', { exact: true }).fill('khong-phai-khoa');
  await page.getByRole('button', { name: 'Mở khoá' }).click();
  await expect(page.getByRole('alert')).toContainText('không phải khoá quản lý');
  // Một khoá Ed25519 hợp lệ nhưng không phải khoá của web.
  await page
    .getByLabel('Khoá quản lý', { exact: true })
    .fill('b3RoZXIta2V5LW5vdC10aGUtc2l0ZS1rZXktMTIzNDU');
  await page.getByRole('button', { name: 'Mở khoá' }).click();
  await expect(page.getByRole('alert')).toContainText('không phải khoá quản lý của web này');
  await expect(page.getByRole('heading', { name: 'Tạo mã' })).toHaveCount(0);
  // Web đã có khoá công khai: nút tạo khoá mới nằm trong phần thu gọn, kèm cảnh báo.
  await expect(page.getByText('Tạo khoá mới (khi lộ khoá cũ)')).toBeVisible();
  await expectNoSeriousA11y(page, 'admin-invites-locked');
});

test('tạo mã từng loại hạn; mã còn hạn vào được và hiện «Bản dành cho»', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await openAdmin(page);
  await unlockAdmin(page);
  await expect(page.getByText('Giữ kín khoá quản lý')).toBeVisible();
  // Mặc định 3 tháng.
  await expect(page.getByRole('radio', { name: '3 tháng' })).toBeChecked();
  const today = todayVN();
  const cases: [string, string, string][] = [
    ['1 tháng', 'một', fmt(addMonths(today, 1))],
    ['2 tháng', 'hai', fmt(addMonths(today, 2))],
    ['3 tháng', 'chị Lan', fmt(addMonths(today, 3))],
    ['4 tháng', 'bốn', fmt(addMonths(today, 4))],
    ['5 tháng', 'năm', fmt(addMonths(today, 5))],
    ['Tự chọn ngày', 'ngày thi', '30/06/2030'],
    ['Vĩnh viễn', 'chủ dự án', 'Vĩnh viễn'],
  ];
  for (const [term, note, shown] of cases) {
    await page.getByRole('radio', { name: term }).check();
    if (term === 'Tự chọn ngày') await page.locator('input[type="date"]').fill('2030-06-30');
    if (term === 'Vĩnh viễn')
      await expect(page.getByRole('note')).toContainText('chỉ dùng cho chủ dự án');
    await page.getByLabel('Ghi chú (tuỳ chọn)').fill(note);
    await page.getByRole('button', { name: 'Tạo mã' }).click();
    const made = page.getByRole('region', { name: `Đã tạo mã cho ${note}` });
    await expect(made).toBeVisible();
    await expect(made).toContainText(`Hạn: ${shown}`);
    const row = page.getByRole('row').filter({ hasText: note }).first();
    await expect(row).toContainText(shown);
    await expect(row).toContainText(shown === 'Vĩnh viễn' ? 'Còn hạn' : 'Còn hạn');
  }
  await expect(page.getByRole('heading', { name: 'Danh sách mã (7)' })).toBeVisible();

  // Tạo lại mã 3 tháng cho chị Lan, sao chép và chia sẻ.
  await page.getByRole('radio', { name: '3 tháng' }).check();
  await page.getByLabel('Ghi chú (tuỳ chọn)').fill('chị Lan');
  await page.getByRole('button', { name: 'Tạo mã' }).click();
  const link = await page.getByLabel('Link mời', { exact: true }).inputValue();
  expect(link).toMatch(/#\/invite\/[A-Za-z0-9_-]{100,}$/);
  await page.getByRole('button', { name: 'Sao chép', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Đã sao chép link' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(link);
  await page.getByRole('button', { name: 'Chia sẻ (Zalo…)' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Zalo' })).toBeVisible();
  await expectNoSeriousA11y(page, 'admin-invites');

  // Người học mở link: vào được, thấy «Bản dành cho: chị Lan» ở chân trang và trang Cài đặt.
  await asLearner(page, link);
  await expect(page.getByRole('navigation').first()).toBeVisible();
  await expect(page.locator('footer')).toHaveText('Bản dành cho: chị Lan');
  await page.goto('./#/settings');
  await expect(page.getByText('Bản dành cho: chị Lan (ghi chú')).toBeVisible();
  // Mở lại web: vào thẳng, không cần mạng để kiểm tra chữ ký.
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Cài đặt' })).toBeVisible();
});

test('mã hết hạn bị chặn; dán link bị ngắt dòng vẫn nhận', async ({ page }) => {
  const expired = await testToken({ expires: '2025-06-30', note: 'cũ' });
  await page.goto('./#/');
  await page.getByLabel('Mã mời').fill(expired.token);
  await page.getByRole('button', { name: 'Vào học' }).click();
  await expect(page.getByRole('alert')).toHaveText('Mã đã hết hạn, liên hệ người quản lý.');
  await expect(gate(page)).toBeVisible();
  // Dán cả lời mời từ Zalo (link bị xuống dòng giữa chừng).
  const ok = await testToken({ expires: addMonths(todayVN(), 1), note: 'Minh' });
  const url = `https://vi-du.github.io/hoc/#/invite/${ok.token}`;
  await page
    .getByLabel('Mã mời')
    .fill(`Mời bạn học tiếng Nga: ${url.slice(0, 60)}\n${url.slice(60)}`);
  await page.getByRole('button', { name: 'Vào học' }).click();
  await expect(page.getByRole('navigation').first()).toBeVisible();
  await expect(page.locator('footer')).toHaveText('Bản dành cho: Minh');
});

test('chữ ký giả hoặc mã bị sửa: bị từ chối', async ({ page }) => {
  const fake = await testToken({
    secret: 'ZmFrZS1hZG1pbi1rZXktZm9yLXRlc3RzLTAxMjM0NTY',
    note: 'giả',
  });
  await page.goto(`./#/invite/${fake.token}`);
  await page.getByRole('button', { name: 'Vào học' }).click();
  await expect(page.getByRole('alert')).toContainText('Mã không hợp lệ');
  // Sửa một ký tự (ví dụ để kéo dài hạn dùng).
  const real = await testToken({ expires: '2027-01-01' });
  const c = real.token[12] === 'A' ? 'B' : 'A';
  await page.getByLabel('Mã mời').fill(real.token.slice(0, 12) + c + real.token.slice(13));
  await page.getByRole('button', { name: 'Vào học' }).click();
  await expect(page.getByRole('alert')).toContainText('Mã không hợp lệ');
  await page.getByLabel('Mã mời').fill(real.token.slice(0, -4));
  await page.getByRole('button', { name: 'Vào học' }).click();
  await expect(page.getByRole('alert')).toContainText('thiếu hoặc thừa');
  await expect(gate(page)).toBeVisible();
});

test('đến hạn thì mã trên máy tự hết hiệu lực; tiến độ giữ nguyên', async ({ page }) => {
  const exp = addMonths(todayVN(), 1);
  const t = await testToken({ expires: exp, note: 'Hoa' });
  await page.clock.install({ time: new Date() });
  await page.goto(`./#/invite/${t.token}`);
  await page.getByRole('button', { name: 'Vào học' }).click();
  await expect(page.getByRole('navigation').first()).toBeVisible();
  await page.goto('./#/settings');
  await page.getByLabel('Tên hiển thị (tuỳ chọn)').fill('Hoa');
  await page.getByLabel('Tên hiển thị (tuỳ chọn)').blur();
  // Hai ngày sau ngày hết hạn.
  await page.clock.setSystemTime(Date.parse(`${exp}T12:00:00+07:00`) + 2 * 86_400_000);
  await page.reload();
  await expect(gate(page)).toBeVisible();
  await expect(page.getByRole('status')).toContainText('Mã đã hết hạn, liên hệ người quản lý');
  // Tiến độ (tên hiển thị trong IndexedDB) vẫn còn khi có mã mới.
  const next = await testToken({ expires: null });
  await page.getByLabel('Mã mời').fill(next.token);
  await page.getByRole('button', { name: 'Vào học' }).click();
  await page.goto('./#/settings');
  await expect(page.getByLabel('Tên hiển thị (tuỳ chọn)')).toHaveValue('Hoa');
});
