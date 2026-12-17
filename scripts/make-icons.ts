/**
 * Sinh logo/icon (DESIGN.md mục 4 «Logo»): ô vuông bo góc màu chính, chữ Я trắng (đường nét lấy từ
 * font Montserrat 800, OFL), chấm đỏ ở góc trên bên phải.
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
/**
 * Chữ Я của Montserrat 800 (gói @fontsource/montserrat, OFL; đơn vị em = 1000, trục y hướng lên).
 * Lấy bằng fontTools SVGPathPen; BOX là khung bao [xMin, yMin, xMax, yMax].
 */
const YA =
  'M466 0V217L513 176H336Q242 176 174.0 207.0Q106 238 69.5 296.0Q33 354 33 434Q33 517 71.5 576.5Q110 636 180.5 668.0Q251 700 346 700H661V0ZM35 0 210 253H409L243 0ZM466 280V593L513 544H350Q292 544 262.5 517.5Q233 491 233 437Q233 384 262.5 356.5Q292 329 348 329H513Z';
const BOX = [33, 0, 661, 700] as const;

function svg(maskable: boolean): string {
  // Chiều cao chữ ~262px (icon thường) / ~202px (maskable), căn giữa theo khung bao của chữ.
  const s = (maskable ? 202 : 262) / (BOX[3] - BOX[1]);
  const cx = 256;
  const cy = maskable ? 268 : 264;
  const tx = cx - ((BOX[0] + BOX[2]) / 2) * s;
  const ty = cy + ((BOX[1] + BOX[3]) / 2) * s;
  const rect = maskable
    ? `<rect width="512" height="512" fill="${PRI}"/>`
    : `<rect x="16" y="16" width="480" height="480" rx="150" fill="${PRI}"/>`;
  const dot = maskable
    ? `<circle cx="392" cy="152" r="28" fill="${RED}" stroke="#ffffff" stroke-width="10"/>`
    : `<circle cx="418" cy="94" r="62" fill="${RED}" stroke="#F4F6FB" stroke-width="22"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${rect}<path transform="translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${s.toFixed(4)} -${s.toFixed(4)})" fill="#ffffff" d="${YA}"/>${dot}</svg>`;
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
