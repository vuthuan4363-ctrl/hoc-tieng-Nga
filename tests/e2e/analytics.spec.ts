/**
 * Bộ đếm ẩn danh (DECISIONS mục 60): chỉ gọi đúng một máy chủ đếm, chỉ sau khi người học đồng ý; tắt hẳn với múi
 * giờ Nga; app chạy đầy đủ khi không đồng ý. Cấu hình thật (`public/config/site.json`) để trống nên các test khác
 * không bao giờ gửi gì; ở đây cấu hình được thay bằng một máy chủ giả.
 */
import type { BrowserContext, Page } from '@playwright/test';
import { TEST_CODES } from './access';
import { expect, test, type Counted } from './fixtures';

const HOST = 'https://dem.example.org';
const SITE = '0d8f8f5e-1111-4222-8333-444455556666';

test.use({ counterHost: HOST });

async function configure(context: BrowserContext) {
  await context.route('**/config/site.json', (route) =>
    route.fulfill({
      json: {
        contact: '',
        analytics: { provider: 'umami', websiteId: SITE, host: HOST, disabledHosts: [] },
      },
    }),
  );
}

/** Giả lập rời tab (ẩn trang) để app gửi ngay phần đã gộp, khỏi chờ hẹn giờ. */
async function hide(page: Page) {
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
    Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true });
  });
}

type Payload = { website: string; url: string; name?: string; data?: Record<string, unknown> };
const events = (counted: Counted[]): Payload[] =>
  counted.flatMap((c) =>
    (Array.isArray(c.body) ? c.body : [c.body]).map((b) => (b as { payload: Payload }).payload),
  );

test.describe('chưa nhập mã', () => {
  test.use({ unlocked: false });
  test('nhập mã → hỏi đồng ý → đồng ý: gửi tới đúng một máy chủ, không kèm mã mời', async ({
    page,
    context,
    counted,
  }) => {
    await configure(context);
    await page.goto(`./#/invite/${TEST_CODES.ok}`);
    await page.getByRole('button', { name: 'Vào học' }).click();
    await expect(page.getByRole('heading', { name: 'Cho phép đếm ẩn danh?' })).toBeFocused();
    await page.getByText('Xem những gì được đếm').click();
    await expect(page.getByText('Mã câu bài tập làm sai')).toBeVisible();
    await page.waitForTimeout(300);
    expect(counted, 'Chưa đồng ý thì chưa gửi gì').toEqual([]);

    await page.getByRole('button', { name: 'Đồng ý' }).click();
    await expect(page.getByRole('navigation').first()).toBeVisible();
    await page.goto('./#/unit/a0-01/goals');
    await expect(page.locator('main h1').first()).toBeVisible();
    await page.goto('./#/dictionary?q=привет');
    await expect(page.locator('main h1').first()).toBeVisible();
    await hide(page);
    await expect.poll(() => counted.length).toBeGreaterThan(0);

    const all = events(counted);
    expect(counted.every((c) => c.method === 'POST')).toBe(true);
    expect(all.every((e) => e.website === SITE)).toBe(true);
    const names = all.map((e) => e.name).filter(Boolean);
    expect(names).toContain('Nhập mã mời');
    expect(names).toContain('Mở web');
    expect(names).toContain('Bắt đầu phần Unit');
    expect(names).toContain('Bỏ dở phần Unit');
    const urls = all.map((e) => e.url);
    expect(urls).toContain('/unit/a0-01/goals');
    expect(urls).toContain('/dictionary');
    const raw = JSON.stringify(counted);
    expect(raw).not.toContain('NGA-');
    expect(raw).not.toContain('CQDE');
    expect(raw).not.toContain('itest01');
    expect(raw).not.toContain('привет');
    expect(raw).not.toContain('invite');
  });
});

test('từ chối: không gửi gì, app vẫn chạy đầy đủ; đổi lại được trong Cài đặt', async ({
  page,
  context,
  counted,
}) => {
  await configure(context);
  await page.goto('./#/');
  await page.getByRole('button', { name: 'Không' }).click();
  await expect(page.getByRole('navigation').first()).toBeVisible();
  await page.goto('./#/unit/a0-01/vocab');
  await expect(page.locator('main h1').first()).toBeVisible();
  await page.goto('./#/settings');
  const no = page.getByRole('radio', { name: 'Không' });
  await expect(no).toBeChecked();
  await hide(page);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Cho phép đếm ẩn danh?' })).toHaveCount(0);
  await page.waitForTimeout(6_000);
  expect(counted, 'Không đồng ý thì không gửi gì').toEqual([]);

  // Đổi ý trong Cài đặt: từ đó mới đếm.
  await page.getByRole('radio', { name: 'Đồng ý' }).check();
  await page.goto('./#/games');
  await expect(page.locator('main h1').first()).toBeVisible();
  await hide(page);
  await expect.poll(() => events(counted).map((e) => e.url)).toContain('/games');
});

test('offline: bỏ phần đã gộp, không gửi', async ({ page, context, counted }) => {
  await configure(context);
  await page.goto('./#/');
  await page.getByRole('button', { name: 'Đồng ý' }).click();
  await expect(page.getByRole('navigation').first()).toBeVisible();
  await page.evaluate(() => (location.hash = '#/settings'));
  await expect(page.locator('main h1').first()).toHaveText('Cài đặt');
  // Mất mạng trước lần gửi đầu (5 giây sau khi đồng ý): phần đã gộp bị bỏ, không gửi lại khi có mạng.
  await context.setOffline(true);
  await hide(page);
  await page.waitForTimeout(6_000);
  await context.setOffline(false);
  await page.waitForTimeout(500);
  expect(counted).toEqual([]);
});

test('chưa cấu hình bộ đếm: không hỏi, không gửi', async ({ page, counted }) => {
  await page.goto('./#/');
  await expect(page.getByRole('navigation').first()).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Cho phép đếm ẩn danh?' })).toHaveCount(0);
  await page.goto('./#/privacy');
  await expect(page.getByText('Người quản lý chưa bật bộ đếm')).toBeVisible();
  await page.goto('./#/settings');
  await expect(page.getByText('Bộ đếm chưa được bật trên bản web này')).toBeVisible();
  await hide(page);
  expect(counted).toEqual([]);
});

test.describe('múi giờ Nga', () => {
  test.use({ timezoneId: 'Europe/Moscow' });
  test('tắt hẳn: không hỏi, không gửi', async ({ page, context, counted }) => {
    await configure(context);
    await page.goto('./#/');
    await expect(page.getByRole('navigation').first()).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Cho phép đếm ẩn danh?' })).toHaveCount(0);
    await page.goto('./#/settings');
    await expect(page.getByText('múi giờ hoặc ngôn ngữ trình duyệt thuộc Nga')).toBeVisible();
    await hide(page);
    await page.waitForTimeout(6_000);
    expect(counted).toEqual([]);
  });
});

test.describe('ngôn ngữ ru-RU', () => {
  test.use({ locale: 'ru-RU' });
  test('tắt hẳn: không hỏi, không gửi', async ({ page, context, counted }) => {
    await configure(context);
    await page.goto('./#/');
    await expect(page.getByRole('navigation').first()).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Cho phép đếm ẩn danh?' })).toHaveCount(0);
    await hide(page);
    expect(counted).toEqual([]);
  });
});

test('trang Quyền riêng tư liệt kê đủ dữ liệu được đếm và máy chủ duy nhất', async ({
  page,
  context,
}) => {
  await configure(context);
  await page.goto('./#/');
  await page.getByRole('button', { name: 'Không' }).click();
  await page.goto('./#/privacy');
  await expect(page.getByRole('heading', { name: 'Quyền riêng tư', level: 1 })).toBeVisible();
  await expect(page.getByText('dem.example.org')).toBeVisible();
  for (const t of [
    'Trang đã mở',
    'quốc gia',
    'Loại thiết bị, hệ điều hành, trình duyệt, cỡ màn hình',
    'Nhập mã mời thành công',
    'Hoàn thành test xếp lớp',
    'Bắt đầu, hoàn thành hoặc bỏ dở',
    'Mã câu bài tập làm sai',
    'Trò chơi đã chơi',
    'Lỗi phát audio',
    'Nội dung bạn gõ, bản ghi âm',
  ])
    await expect(page.getByText(t).first()).toBeVisible();
  await expect(page.getByText('Lựa chọn hiện tại: không đồng ý')).toBeVisible();
  await page.goto('./#/admin/stats');
  await expect(page.getByRole('heading', { name: 'Số liệu đếm ẩn danh' })).toBeVisible();
  await expect(page.getByText('Unit bỏ dở nhiều')).toBeVisible();
});
