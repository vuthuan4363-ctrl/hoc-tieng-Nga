/**
 * Không để lọt chữ tiếng Anh ra giao diện tiếng Việt (nhãn chủ điểm, nút, thông báo, aria-label…).
 * Lấy toàn bộ chữ hiển thị và các thuộc tính đọc được bằng trình đọc màn hình, bỏ phần tiếng Nga
 * (lang="ru"), rồi dùng cùng bộ kiểm tra với validate:content (src/lib/lang-check.ts).
 */
import type { Page } from '@playwright/test';
import { englishWords } from '../../scripts/lib/english';
import { englishIn } from '../../src/lib/lang-check';
import { expect, gotoApp, markUnitsPassed, test } from './fixtures';

const english = englishWords();

async function visibleVietnamese(page: Page): Promise<string> {
  return page.evaluate(() => {
    const skip = (el: Element | null) =>
      !!el?.closest(
        '[lang^="ru"], script, style, noscript, code, kbd, svg, [data-lang-check="off"]',
      );
    const out: string[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const el = n.parentElement;
      if (!el || skip(el)) continue;
      const t = n.textContent?.trim();
      if (t) out.push(t);
    }
    for (const el of document.body.querySelectorAll('[aria-label], [title], [placeholder], [alt]'))
      if (!skip(el))
        for (const a of ['aria-label', 'title', 'placeholder', 'alt']) {
          const v = el.getAttribute(a);
          if (v) out.push(v);
        }
    out.push(document.title);
    return out.join('\n');
  });
}

const PAGES = [
  '/',
  '/path',
  '/learn',
  '/review',
  '/mistakes',
  '/dictionary',
  '/reference',
  '/progress',
  '/settings',
  '/games',
  '/more',
  '/about',
  '/start',
  '/goal',
  '/placement',
  '/exam/a1',
  '/library',
  '/listen',
  '/report',
  '/demo',
];
const UNIT_PARTS = ['goals', 'vocab', 'dialogue', 'grammar', 'pronunciation', 'culture', 'summary'];

test('không có chữ tiếng Anh trên các trang chính và các phần của Unit', async ({ page }) => {
  test.setTimeout(180_000);
  await gotoApp(page, '/');
  await markUnitsPassed(page, [
    { id: 'a0-01', level: 'a0' },
    { id: 'a0-02', level: 'a0' },
  ]);
  const found: string[] = [];
  const check = async (where: string) => {
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(250);
    const hits = englishIn(await visibleVietnamese(page), english);
    if (hits.length) found.push(`${where}: ${hits.join(', ')}`);
  };
  for (const p of PAGES) {
    await gotoApp(page, p);
    await check(p);
  }
  for (const unit of ['a0-01', 'a0-03', 'a0-05', 'a1-05', 'a1-17'])
    for (const part of UNIT_PARTS) {
      await gotoApp(page, `/unit/${unit}/${part}`);
      await check(`/unit/${unit}/${part}`);
    }
  expect(found, 'chữ tiếng Anh lọt ra giao diện').toEqual([]);
});
