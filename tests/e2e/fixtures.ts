/**
 * Fixture chung: mọi request ra ngoài origin đều bị CHẶN và ghi lại; cuối mỗi test, danh sách phải rỗng.
 * Đây là kiểm tra tự động cho yêu cầu "lúc chạy không gọi bất kỳ tên miền bên ngoài nào" (mục 2.2).
 */
import AxeBuilder from '@axe-core/playwright';
import { test as base, expect, type Page } from '@playwright/test';
import { setupAccess } from './access';

export const test = base.extend<{ external: string[]; unlocked: boolean; access: undefined }>({
  /** Mặc định trình duyệt đã nhập mã mời; test màn hình mã mời đặt `test.use({ unlocked: false })`. */
  unlocked: [true, { option: true }],
  access: [
    async ({ context, unlocked }, use) => {
      await setupAccess(context, { unlocked });
      await use(undefined);
    },
    { auto: true },
  ],
  external: [
    async ({ context, baseURL }, use) => {
      const origin = new URL(baseURL!).origin;
      const external: string[] = [];
      await context.route('**/*', (route) => {
        const url = route.request().url();
        if (url.startsWith(origin) || url.startsWith('data:') || url.startsWith('blob:'))
          return route.fallback();
        external.push(url);
        return route.abort('blockedbyclient');
      });
      await use(external);
      expect(external, 'Không được gọi tên miền ngoài').toEqual([]);
    },
    { auto: true },
  ],
  page: async ({ page }, use) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await use(page);
    expect(errors, 'Không có lỗi JavaScript').toEqual([]);
  },
});

export { expect };

/** Chạy axe-core, chỉ fail với lỗi mức serious/critical (Định nghĩa hoàn thành, mục 13). */
export async function expectNoSeriousA11y(page: Page, label: string) {
  // Chờ các chuyển động CSS hữu hạn kết thúc: axe đo màu giữa lúc nút đang chuyển từ «tắt» sang «bật»
  // sẽ báo sai lỗi tương phản.
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => a.effect?.getComputedTiming().endTime !== Infinity)
        .map((a) => a.finished.catch(() => undefined)),
    ),
  );
  // @axe-core/playwright khai báo kiểu Page của playwright-core bản khác; đối tượng thực là một.
  const r = await new AxeBuilder({
    page: page as unknown as ConstructorParameters<typeof AxeBuilder>[0]['page'],
  })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  const bad = r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(
    bad.map(
      (v) =>
        `${label}: ${v.id} (${v.impact}) — ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
    ),
  ).toEqual([]);
}

export async function gotoApp(page: Page, hash = '/') {
  await page.goto(`./#${hash}`);
  await expect(page).toHaveURL(new RegExp(`#${hash.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`));
  await expect(page.locator('main h1').first()).toBeVisible();
}

const PART_LABELS: Record<string, string> = {
  goals: '1. Mục tiêu',
  vocab: '2. Từ mới',
  dialogue: '3. Hội thoại',
  grammar: '4. Ngữ pháp',
  pronunciation: '5. Phát âm',
  practice: '6. Luyện tập',
  listening: '7. Nghe',
  speaking: '8. Nói',
  writing: '9. Viết',
  culture: '10. Văn hoá',
  summary: '11. Tổng kết & kiểm tra',
};

/**
 * Mở một phần của Unit và chờ ĐÚNG phần đó hiện xong. Đổi phần chỉ đổi hash: trang không tải lại nên
 * `networkidle` trả về ngay, và «main h2» đầu tiên có thể vẫn là tiêu đề của phần trước. Vì vậy chờ vùng mang tên
 * phần mới và chờ hết chỉ báo «Đang tải…» (DECISIONS mục 42).
 */
export async function gotoUnitPart(page: Page, unit: string, part: string) {
  await gotoApp(page, `/unit/${unit}/${part}`);
  const label = PART_LABELS[part]!;
  await expect(
    page.locator(`main section[aria-label="${label}"] > h2`).filter({ hasText: label }),
  ).toBeVisible();
  await page.waitForLoadState('networkidle');
  await expect(page.locator('main').getByText('Đang tải…')).toHaveCount(0);
}

/**
 * Đánh dấu các Unit đã đạt (ghi thẳng vào IndexedDB của app) để mở khoá Unit phía sau.
 * Cần gọi sau khi app đã mở ít nhất một lần (cơ sở dữ liệu đã được tạo).
 */
export async function markUnitsPassed(page: Page, units: { id: string; level: string }[]) {
  await page.evaluate(async (list) => {
    const db = await new Promise<IDBDatabase>((res, rej) => {
      const r = indexedDB.open('hoc-tieng-nga');
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    const tx = db.transaction('units', 'readwrite');
    const now = Date.now();
    for (const u of list)
      tx.objectStore('units').put({
        unitId: u.id,
        level: u.level,
        done: [],
        practiceBest: null,
        testBest: 100,
        passed: true,
        skippedByTest: true,
        startedAt: now,
        updatedAt: now,
      });
    await new Promise((res, rej) => {
      tx.oncomplete = res;
      tx.onerror = () => rej(tx.error);
    });
    db.close();
  }, units);
}
