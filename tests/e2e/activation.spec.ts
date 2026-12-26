/**
 * Kích hoạt mã mời qua máy chủ nhỏ (DECISIONS mục 63), 375px và 1280px. Máy chủ là lõi thật
 * (`server/activation/core.ts` + D1 trên SQLite) chạy trong tiến trình test; mọi địa chỉ ngoài khác bị chặn.
 */
import type { Browser, Page } from '@playwright/test';
import { addMonths, todayVN } from '../../src/lib/access/token';
import { TEST_ADMIN_SECRET, TEST_CODES, testToken } from './access';
import { ACTIVATION_URL, setupDevice, type TestServer } from './activationRoute';
import { expect, expectNoSeriousA11y, test } from './fixtures';

test.use({ unlocked: false, activation: true });

const gate = (page: Page) => page.getByRole('heading', { name: 'Nhập mã mời' });

async function enter(page: Page, token: string) {
  await page.goto(`./#/invite/${token}`);
  await expect(gate(page)).toBeVisible();
  await page.getByRole('button', { name: 'Vào học' }).click();
}

/** Thiết bị thứ hai: trình duyệt mới hoàn toàn (bộ nhớ riêng), cùng máy chủ kích hoạt. */
async function otherDevice(browser: Browser, srv: TestServer, baseURL: string) {
  const ctx = await browser.newContext({ baseURL, serviceWorkers: 'block' });
  const external = await setupDevice(ctx, srv, new URL(baseURL).origin);
  const page = await ctx.newPage();
  return { ctx, page, external };
}

/** Mở web lại như sau 6 giờ (để máy kiểm tra lại với máy chủ). */
async function reopenLater(page: Page) {
  await page.evaluate(() => localStorage.removeItem('htn-access-checked'));
  await page.reload();
}

async function openAdmin(page: Page) {
  await page.goto(`./#/invite/${TEST_CODES.ok}`);
  await page.getByRole('button', { name: 'Vào học' }).click();
  await expect(page.getByRole('navigation').first()).toBeVisible();
  await page.goto('./#/admin/invites');
  await page.getByLabel('Khoá quản lý', { exact: true }).fill(TEST_ADMIN_SECRET);
  await page.getByRole('button', { name: 'Mở khoá' }).click();
  await expect(page.getByRole('heading', { name: 'Tạo mã' })).toBeVisible();
}

test('kích hoạt lần đầu cần mạng; máy thứ hai bị từ chối', async ({
  page,
  browser,
  baseURL,
  activationServer,
}) => {
  const srv = activationServer!;
  const { token } = await testToken({ expires: addMonths(todayVN(), 3), note: 'chị Lan' });

  // Không kết nối được máy chủ: chưa vào được.
  srv.down = true;
  await enter(page, token);
  await expect(page.getByRole('alert')).toContainText('Không kết nối được máy chủ kích hoạt');
  await expect(gate(page)).toBeVisible();

  srv.down = false;
  await page.getByRole('button', { name: 'Vào học' }).click();
  await expect(page.getByRole('navigation').first()).toBeVisible();
  await expect(page.locator('footer')).toHaveText('Bản dành cho: chị Lan');
  // Máy chủ chỉ lưu bốn trường; không có ghi chú.
  const rows = srv.dump();
  expect(rows).toHaveLength(1);
  expect(Object.keys(rows[0]!).sort()).toEqual(['activated_at', 'device', 'id', 'revoked_at']);
  expect(JSON.stringify(rows)).not.toContain('Lan');

  // Máy thứ hai nhập cùng mã: bị từ chối.
  const b = await otherDevice(browser, srv, baseURL!);
  await enter(b.page, token);
  await expect(b.page.getByRole('alert')).toContainText('Mã đã được dùng trên thiết bị khác');
  await expect(gate(b.page)).toBeVisible();
  await expectNoSeriousA11y(b.page, 'activation-other-device');
  expect(b.external).toEqual([]);
  await b.ctx.close();
});

test('gỡ khoá thiết bị: máy mới vào được, máy cũ bị khoá, tiến độ giữ nguyên', async ({
  page,
  browser,
  baseURL,
  activationServer,
}) => {
  const srv = activationServer!;
  await openAdmin(page);
  await page.getByLabel('Ghi chú (tuỳ chọn)').fill('anh Minh');
  await page.getByRole('button', { name: 'Tạo mã' }).click();
  const link = await page.getByLabel('Link mời', { exact: true }).inputValue();
  const row = page.getByRole('row').filter({ hasText: 'anh Minh' });
  await expect(row).toContainText('Chưa kích hoạt');
  await expect(row.getByRole('button', { name: 'Gỡ khoá thiết bị của anh Minh' })).toBeDisabled();

  // Máy A (người học) kích hoạt.
  const a = await otherDevice(browser, srv, baseURL!);
  await a.page.goto(link);
  await a.page.getByRole('button', { name: 'Vào học' }).click();
  await expect(a.page.getByRole('navigation').first()).toBeVisible();
  await a.page.goto('./#/settings');
  await a.page.getByLabel('Tên hiển thị (tuỳ chọn)').fill('Minh');
  await a.page.getByLabel('Tên hiển thị (tuỳ chọn)').blur();

  await page.getByRole('button', { name: 'Tải lại trạng thái' }).click();
  await expect(row).toContainText('Đã kích hoạt');

  // Máy B (máy mới) bị từ chối, cho tới khi người quản lý gỡ khoá.
  const b = await otherDevice(browser, srv, baseURL!);
  await b.page.goto(link);
  await b.page.getByRole('button', { name: 'Vào học' }).click();
  await expect(b.page.getByRole('alert')).toContainText('thiết bị khác');
  page.once('dialog', (d) => void d.accept());
  await row.getByRole('button', { name: 'Gỡ khoá thiết bị của anh Minh' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Đã gỡ khoá thiết bị' })).toBeVisible();
  await expect(row).toContainText('Chưa kích hoạt');
  await b.page.getByRole('button', { name: 'Vào học' }).click();
  await expect(b.page.getByRole('navigation').first()).toBeVisible();

  // Máy A lần kiểm tra sau: bị khoá, có lời giải thích; tiến độ trên máy A vẫn còn.
  await reopenLater(a.page);
  await expect(gate(a.page)).toBeVisible();
  await expect(a.page.getByRole('status')).toContainText('đã được dùng trên thiết bị khác');
  const kept = await a.page.evaluate(
    () =>
      new Promise<number>((res) => {
        const r = indexedDB.open('hoc-tieng-nga');
        r.onsuccess = () => res(r.result.objectStoreNames.length);
        r.onerror = () => res(0);
      }),
  );
  expect(kept).toBeGreaterThan(0);
  expect([...a.external, ...b.external]).toEqual([]);
  await a.ctx.close();
  await b.ctx.close();
});

test('thu hồi ngay có tác dụng; mã chưa kích hoạt bị thu hồi thì không kích hoạt được', async ({
  page,
  browser,
  baseURL,
  activationServer,
}) => {
  const srv = activationServer!;
  await openAdmin(page);
  for (const note of ['Hoa', 'Tuấn']) {
    await page.getByLabel('Ghi chú (tuỳ chọn)').fill(note);
    await page.getByRole('button', { name: 'Tạo mã' }).click();
    await expect(page.getByRole('region', { name: `Đã tạo mã cho ${note}` })).toBeVisible();
  }
  const links = await page.evaluate(
    () => JSON.parse(localStorage.getItem('htn-admin-codes')!) as { note: string; token: string }[],
  );
  const tokenOf = (n: string) => links.find((c) => c.note === n)!.token;

  const a = await otherDevice(browser, srv, baseURL!);
  await enter(a.page, tokenOf('Hoa'));
  await expect(a.page.getByRole('navigation').first()).toBeVisible();

  for (const note of ['Hoa', 'Tuấn']) {
    page.once('dialog', (d) => void d.accept());
    await page.getByRole('button', { name: `Thu hồi ngay của ${note}` }).click();
    const row = page.getByRole('row').filter({ hasText: note });
    await expect(row).toContainText('Đã thu hồi');
    await expect(row.getByRole('button', { name: `Thu hồi ngay của ${note}` })).toBeDisabled();
  }
  await reopenLater(a.page);
  await expect(gate(a.page)).toBeVisible();
  await expect(a.page.getByRole('status')).toContainText('Mã đã bị thu hồi');

  const b = await otherDevice(browser, srv, baseURL!);
  await enter(b.page, tokenOf('Tuấn'));
  await expect(b.page.getByRole('alert')).toContainText('Mã đã bị thu hồi');
  expect([...a.external, ...b.external]).toEqual([]);
  await a.ctx.close();
  await b.ctx.close();
});

test('mã «không cần kích hoạt»: dùng được khi máy chủ không kết nối được; mã hết hạn, chữ ký giả bị từ chối', async ({
  page,
  activationServer,
}) => {
  const srv = activationServer!;
  const fake = await testToken({ secret: 'ZmFrZS1hZG1pbi1rZXktZm9yLXRlc3RzLTAxMjM0NTY' });
  await enter(page, fake.token);
  await expect(page.getByRole('alert')).toContainText('Mã không hợp lệ');
  const old = await testToken({ expires: '2025-03-01' });
  await page.getByLabel('Mã mời').fill(old.token);
  await page.getByRole('button', { name: 'Vào học' }).click();
  await expect(page.getByRole('alert')).toHaveText('Mã đã hết hạn, liên hệ người quản lý.');
  expect(srv.calls).toEqual([]);

  srv.down = true;
  const free = await testToken({ noActivation: true, note: 'ở Nga' });
  await page.getByLabel('Mã mời').fill(free.token);
  await page.getByRole('button', { name: 'Vào học' }).click();
  await expect(page.getByRole('navigation').first()).toBeVisible();
  expect(srv.dump()).toEqual([]);
});

test('trang quản lý: có máy chủ thì hiện trạng thái, kiểm tra máy chủ; chỉ gọi đúng địa chỉ máy chủ', async ({
  page,
  activationServer,
}) => {
  const srv = activationServer!;
  await openAdmin(page);
  await expect(page.getByText('Không cần kích hoạt qua máy chủ')).toBeVisible();
  await page.getByRole('button', { name: 'Kiểm tra máy chủ' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'đang chạy' })).toBeVisible();
  await page.getByLabel('Ghi chú (tuỳ chọn)').fill('Lan');
  await page.getByRole('button', { name: 'Tạo mã' }).click();
  await expect(page.getByRole('row').filter({ hasText: 'Lan' })).toContainText('Chưa kích hoạt');
  await expect(page.getByText(ACTIVATION_URL)).toBeVisible();
  await expectNoSeriousA11y(page, 'admin-invites-server');
  // Mọi lệnh tới máy chủ đều là lệnh đã ký; không có yêu cầu nào khác.
  expect(srv.calls.every((c) => /^(GET \/health|POST \/(admin|activate|check))$/.test(c))).toBe(
    true,
  );
});

test.describe('sau khi kích hoạt', () => {
  // Cần service worker thật để mở lại web khi mất mạng (như offline.spec.ts).
  test.use({ serviceWorkers: 'allow' });

  test('học offline được; máy chủ không kết nối được cũng không bị khoá', async ({
    page,
    context,
    activationServer,
  }) => {
    const srv = activationServer!;
    const { token } = await testToken({ note: 'Hà' });
    await enter(page, token);
    await expect(page.getByRole('navigation').first()).toBeVisible();
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    await page.reload();
    await page.evaluate(async () => {
      if (!navigator.serviceWorker.controller)
        await new Promise((r) =>
          navigator.serviceWorker.addEventListener('controllerchange', r, { once: true }),
        );
    });
    await page.evaluate(() => (location.hash = '/unit/a0-01/grammar'));
    await expect(page.locator('main h2').first()).toBeVisible();

    // Mất mạng hẳn, đã quá 6 giờ từ lần kiểm tra trước: vẫn vào học.
    await context.setOffline(true);
    await reopenLater(page);
    await expect(page.locator('main h1').first()).toBeVisible();
    await expect(gate(page)).toHaveCount(0);
    await page.evaluate(() => (location.hash = '/unit/a0-01/grammar'));
    await expect(page.locator('main h2').first()).toBeVisible();

    // Có mạng lại nhưng máy chủ bị chặn: vẫn học tiếp.
    srv.down = true;
    await context.setOffline(false);
    await reopenLater(page);
    await expect(page.locator('main h1').first()).toBeVisible();
    await expect(gate(page)).toHaveCount(0);
    expect(srv.dump()).toHaveLength(1);
  });
});
