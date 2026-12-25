import { ART_NAMES } from '../../content/schema';
import { expect, gotoApp, markUnitsPassed, test } from './fixtures';

/** Hộp bao (px) của vùng chính và của khung hình; vùng chính phải nằm trọn trong khung (sai số 1px). */
async function focusInside(svg: import('@playwright/test').Locator) {
  return svg.evaluate((el) => {
    const f = el.querySelector('[data-focus]')!.getBoundingClientRect();
    const b = el.getBoundingClientRect();
    return {
      ok: f.top >= b.top - 1 && f.bottom <= b.bottom + 1,
      focus: [Math.round(f.top), Math.round(f.bottom)],
      box: [Math.round(b.top), Math.round(b.bottom)],
    };
  });
}

test('mọi hình minh hoạ: vùng chính (nhân vật, vật thể) không bị cắt ở mọi khung', async ({
  page,
}) => {
  await gotoApp(page, '/admin/art');
  await expect(page.locator('li[data-art]')).toHaveCount(ART_NAMES.length);
  const svgs = page.locator('[data-frame] svg[data-art]');
  await expect(svgs.first().locator('[data-focus]')).toBeAttached();
  const n = await svgs.count();
  expect(n).toBe(ART_NAMES.length * 4);
  const bad: string[] = [];
  for (let i = 0; i < n; i++) {
    const svg = svgs.nth(i);
    const r = await focusInside(svg);
    if (!r.ok) {
      const name = await svg.getAttribute('data-art');
      const frame = await svg.evaluate(
        (e) => e.closest<HTMLElement>('[data-frame]')!.dataset.frame,
      );
      bad.push(`${name} @ ${frame}: ${r.focus.join('–')} ngoài ${r.box.join('–')}`);
    }
  }
  expect(bad).toEqual([]);
});

test('đầu Unit A2-16 thật: thấy trọn vùng chính (đầu nhân vật không bị cắt)', async ({ page }) => {
  await gotoApp(page, '/');
  await markUnitsPassed(page, [{ id: 'a2-15', level: 'a2' }]);
  await gotoApp(page, '/unit/a2-16/goals');
  const svg = page.locator('svg[data-art="guests"]');
  await expect(svg.locator('[data-focus]')).toBeAttached();
  expect((await focusInside(svg)).ok).toBe(true);
});
