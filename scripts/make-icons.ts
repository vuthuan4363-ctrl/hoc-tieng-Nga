/**
 * Sinh icon PNG cho PWA (192, 512, maskable 512) từ public/icons/icon.svg bằng Chromium của Playwright.
 * Dùng phông Noto Sans tự host để chữ "Яа" hiển thị giống nhau trên mọi máy build.
 * Chạy: npm run build:icons (kết quả được commit, không cần chạy lúc build thường).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright';

const root = resolve(import.meta.dirname, '..');
const font = readFileSync(
  resolve(root, 'public/fonts/noto-sans-cyrillic-700-normal.woff2'),
).toString('base64');

function svg(maskable: boolean): string {
  // Bản maskable: nền tràn toàn khung, chữ nằm trong "vùng an toàn" 80% ở giữa.
  const rx = maskable ? 0 : 112;
  const size = maskable ? 176 : 220;
  const y = maskable ? 304 : 318;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect width="512" height="512" rx="${rx}" fill="#1f4fd1"/>
  <text x="256" y="${y}" font-family="IconFont" font-size="${size}" font-weight="700" text-anchor="middle" fill="#ffffff">Яа</text>
</svg>`;
}

const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, px, maskable] of [
  ['icon-192.png', 192, false],
  ['icon-512.png', 512, false],
  ['icon-maskable-512.png', 512, true],
] as const) {
  await page.setViewportSize({ width: px, height: px });
  await page.setContent(
    `<style>@font-face{font-family:IconFont;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:700}
    html,body{margin:0;background:transparent}svg{width:${px}px;height:${px}px;display:block}</style>${svg(maskable)}`,
  );
  await page.evaluate(() => document.fonts.ready);
  const buf = await page.screenshot({
    omitBackground: true,
    clip: { x: 0, y: 0, width: px, height: px },
  });
  writeFileSync(resolve(root, 'public/icons', name), buf);
  console.log(`public/icons/${name}`);
}
await browser.close();
