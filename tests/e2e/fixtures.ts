/**
 * Fixture chung: mọi request ra ngoài origin đều bị CHẶN và ghi lại; cuối mỗi test, danh sách phải rỗng.
 * Đây là kiểm tra tự động cho yêu cầu "lúc chạy không gọi bất kỳ tên miền bên ngoài nào" (mục 2.2).
 */
import AxeBuilder from '@axe-core/playwright';
import { test as base, expect, type Page } from '@playwright/test';

export const test = base.extend<{ external: string[] }>({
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
