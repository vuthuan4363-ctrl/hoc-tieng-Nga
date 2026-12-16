/**
 * Sinh logo/icon (DESIGN.md mục 4 «Logo»): ô vuông bo góc màu chính, chữ Я trắng (đường nét lấy từ
 * font Unbounded 700, OFL), chấm đỏ ở góc trên bên phải.
 *   public/icons/icon.svg            favicon SVG (không phụ thuộc font)
 *   public/icons/icon-192.png, -512  icon PWA
 *   public/icons/icon-maskable-512   icon PWA dạng maskable (nền tràn, nội dung trong vùng an toàn 80%)
 * Chạy: npm run build:icons (kết quả được commit). PNG được vẽ bằng Chromium của Playwright.
 */
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright';

const root = resolve(import.meta.dirname, '..');
const PRI = '#2D4BE0';
const RED = '#E63946';
/** Chữ Я của Unbounded 700 (đơn vị em = 1000, trục y hướng lên; khung 26…790 × 0…750). */
const YA =
  'M646 417V270H333L332 274Q246 274 181.5 303.0Q117 332 81.5 385.0Q46 438 46 509Q46 582 81.5 635.5Q117 689 181.5 719.5Q246 750 332 750H790V0H582V695L675 602H362Q311 602 282.5 577.5Q254 553 254 509Q254 466 282.5 441.5Q311 417 362 417ZM522 351 266 0H26L290 351Z';

function svg(maskable: boolean): string {
  const s = maskable ? 0.27 : 0.35;
  const cx = 256;
  const cy = maskable ? 268 : 264;
  const tx = cx - 408 * s;
  const ty = cy + 375 * s;
  const rect = maskable
    ? `<rect width="512" height="512" fill="${PRI}"/>`
    : `<rect x="16" y="16" width="480" height="480" rx="150" fill="${PRI}"/>`;
  const dot = maskable
    ? `<circle cx="392" cy="152" r="28" fill="${RED}" stroke="#ffffff" stroke-width="10"/>`
    : `<circle cx="418" cy="94" r="62" fill="${RED}" stroke="#F4F6FB" stroke-width="22"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${rect}<path transform="translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${s} -${s})" fill="#ffffff" d="${YA}"/>${dot}</svg>`;
}

writeFileSync(resolve(root, 'public/icons/icon.svg'), svg(false) + '\n');
const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, px, maskable] of [
  ['icon-192.png', 192, false],
  ['icon-512.png', 512, false],
  ['icon-maskable-512.png', 512, true],
] as const) {
  await page.setViewportSize({ width: px, height: px });
  await page.setContent(
    `<style>html,body{margin:0;background:transparent}svg{width:${px}px;height:${px}px;display:block}</style>${svg(maskable)}`,
  );
  const buf = await page.screenshot({
    omitBackground: true,
    clip: { x: 0, y: 0, width: px, height: px },
  });
  writeFileSync(resolve(root, 'public/icons', name), buf);
  console.log(`public/icons/${name}`);
}
await browser.close();
