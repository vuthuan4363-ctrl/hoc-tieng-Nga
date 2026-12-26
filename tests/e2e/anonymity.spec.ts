/**
 * Ẩn danh dự án (DECISIONS mục 62): giao diện không được nhắc tới công cụ soạn hay tác giả ngoài «27.06».
 * Quét chữ hiển thị, thuộc tính (aria-label, title, alt, placeholder), tiêu đề tab, thẻ meta ở mọi loại trang,
 * cùng toàn bộ dữ liệu đóng gói (dist/data, index.html, manifest).
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type { Page } from '@playwright/test';
import { GAME_IDS } from '../../src/lib/games';
import { UNIT_PARTS } from '../../src/lib/storage/types';
import { TEST_CODES } from './access';
import { expect, test } from './fixtures';

/** Chữ cấm. «AI» phân biệt hoa thường (chữ «ai» tiếng Việt vẫn dùng bình thường); các chữ khác không phân biệt. */
const BANNED: [string, RegExp][] = [
  ['Claude', /(?<![\p{L}\p{N}])claude(?![\p{L}\p{N}])/iu],
  ['Anthropic', /(?<![\p{L}\p{N}])anthropic(?![\p{L}\p{N}])/iu],
  ['AI', /(?<![\p{L}\p{N}])A\.?I\.?(?![\p{L}\p{N}])/u],
  ['máy soạn', /máy\s+soạn/iu],
  ['agent', /(?<![\p{L}\p{N}])agents?(?![\p{L}\p{N}])/iu],
];

function findBanned(text: string, where: string): string[] {
  const out: string[] = [];
  for (const [name, re] of BANNED) {
    const m = re.exec(text);
    if (m)
      out.push(
        `${where}: «${name}» trong «${text.slice(Math.max(0, m.index - 40), m.index + 40).replace(/\s+/g, ' ')}»`,
      );
  }
  return out;
}

async function pageText(page: Page): Promise<string> {
  return page.evaluate(() => {
    const parts = [document.title, document.body.innerText];
    for (const el of document.querySelectorAll('*'))
      for (const a of ['aria-label', 'aria-description', 'title', 'alt', 'placeholder'])
        if (el.hasAttribute(a)) parts.push(el.getAttribute(a)!);
    for (const m of document.querySelectorAll('meta[content]'))
      parts.push(m.getAttribute('content')!);
    // Nội dung trong <details> đang đóng và <title> của SVG không có trong innerText.
    for (const el of document.querySelectorAll('details, svg title, template'))
      parts.push(el.textContent ?? '');
    return parts.join('\n');
  });
}

const PAGES = [
  '/',
  '/path',
  '/games',
  ...GAME_IDS.map((g) => `/games?g=${g}`),
  '/start',
  '/placement',
  '/goal',
  '/checkpoint',
  '/exam/a1',
  '/exam/a2',
  '/exam/a1/real',
  '/report',
  '/listen',
  '/library',
  '/review',
  '/mistakes',
  '/dictionary',
  '/dictionary?q=молоко',
  '/reference',
  '/settings',
  '/import',
  '/progress',
  '/achievements',
  '/demo',
  '/about',
  '/install',
  '/more',
  '/admin/review',
  '/admin/audio',
  '/admin/art',
  '/admin/stats',
  '/admin/invites',
  '/privacy',
  '/khong-co-trang-nay',
  ...UNIT_PARTS.map((p) => `/unit/a1-01/${p}`),
  '/unit/a0-01/summary',
  '/unit/a2-24/summary',
];

test('mọi trang: không nhắc Claude, Anthropic, AI, «máy soạn», agent', async ({ page }) => {
  test.setTimeout(300_000);
  const hits: string[] = [];
  const seen: string[] = [];
  const visit = async (hash: string) => {
    // Tải hẳn trang mới (không chỉ đổi hash) để không đọc nhầm nội dung của trang trước.
    await page.goto('./robots.txt');
    await page.goto(`./#${hash}`);
    await expect(page.locator('main h1').first()).toBeVisible();
    await page.waitForLoadState('networkidle');
    await expect(page.getByText('Đang tải…')).toHaveCount(0);
    seen.push(hash);
    hits.push(...findBanned(await pageText(page), hash));
  };
  for (const hash of PAGES) await visit(hash);
  // Mọi truyện trong Thư viện.
  await page.goto('./#/library');
  await expect(page.locator('main a[href*="#/library/"]').first()).toBeVisible();
  const stories = await page
    .locator('main a[href*="#/library/"]')
    .evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).hash.slice(1)));
  expect(stories.length).toBeGreaterThan(0);
  for (const s of new Set(stories)) await visit(s);
  expect(seen.length).toBeGreaterThan(PAGES.length);
  expect(hits).toEqual([]);
});

test.describe('màn hình mã mời và hỏi đồng ý đếm', () => {
  test.use({ unlocked: false });
  test('không có chữ cấm', async ({ page, context }) => {
    await context.route('**/config/site.json', (route) =>
      route.fulfill({
        json: {
          contact: 'quanly@example.org',
          analytics: {
            websiteId: '0d8f8f5e-1111-4222-8333-444455556666',
            host: 'https://dem.example.org',
          },
        },
      }),
    );
    await page.goto(`./#/invite/${TEST_CODES.ok}`);
    await expect(page.getByRole('heading', { name: 'Nhập mã mời' })).toBeVisible();
    const hits = findBanned(await pageText(page), 'mã mời');
    await page.getByRole('button', { name: 'Vào học' }).click();
    await expect(page.getByRole('heading', { name: 'Cho phép đếm ẩn danh?' })).toBeVisible();
    hits.push(...findBanned(await pageText(page), 'hỏi đồng ý'));
    await page.getByRole('button', { name: 'Không' }).click();
    await expect(page.getByRole('navigation').first()).toBeVisible();
    expect(hits).toEqual([]);
  });
});

test('dữ liệu đóng gói, index.html và manifest: không có chữ cấm', async ({ page }) => {
  const dist = resolve('dist');
  const hits: string[] = [];
  const walk = (dir: string) => {
    for (const f of readdirSync(dir)) {
      const p = join(dir, f);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.(json|html|webmanifest)$/.test(f))
        hits.push(...findBanned(readFileSync(p, 'utf8'), p.slice(dist.length + 1)));
    }
  };
  walk(join(dist, 'data'));
  for (const f of readdirSync(dist))
    if (/\.(html|webmanifest)$/.test(f))
      hits.push(...findBanned(readFileSync(join(dist, f), 'utf8'), f));
  expect(hits).toEqual([]);
  // Thẻ tác giả trong trang.
  await page.goto('./#/');
  await expect(page.locator('meta[name="author"]')).toHaveAttribute('content', '27.06');
});

test('bộ quét bắt được chữ cấm (kiểm tra chính bộ quét)', () => {
  expect(findBanned('Soạn bằng Claude Code', 'x')).toHaveLength(1);
  expect(findBanned('có sự hỗ trợ của AI.', 'x')).toHaveLength(1);
  expect(findBanned('do máy soạn', 'x')).toHaveLength(1);
  expect(findBanned('AI agent', 'x')).toHaveLength(2);
  expect(findBanned('Ai cũng học được. Tại sao? navigator.userAgent', 'x')).toEqual([]);
});
