/**
 * Lighthouse trên khổ điện thoại (mặc định của Lighthouse: Moto G Power, mạng 4G chậm giả lập).
 * Yêu cầu (mục 13): ≥ 90 ở cả bốn mục Performance, Accessibility, Best Practices, SEO.
 * Cần `npm run build` trước; script tự chạy `vite preview`.
 * Chrome: biến CHROME_PATH, mặc định Chromium cài sẵn của Playwright.
 * Chạy lại vài trang: LH_PAGES='#/unit/a0-01/vocab,#/' npm run lighthouse
 */
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import * as chromeLauncher from 'chrome-launcher';
import lighthouse from 'lighthouse';
import { chromium } from 'playwright';

const MIN = 90;
const PORT = 4174;
const PAGES = [
  '#/',
  '#/path',
  '#/start',
  '#/placement',
  '#/exam/a1',
  '#/goal',
  '#/games',
  '#/unit/a0-01/vocab',
  '#/unit/a1-01/dialogue',
  '#/unit/a1-01/practice',
  '#/dictionary',
  '#/report',
  '#/listen',
  '#/library/lib-pismo-mame',
  '#/settings',
];

const root = resolve(import.meta.dirname, '..');
const chromePath = process.env.CHROME_PATH ?? chromium.executablePath();

const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], {
  cwd: root,
  stdio: 'ignore',
});
await new Promise((r) => setTimeout(r, 2500));

const chrome = await chromeLauncher.launch({
  chromePath,
  chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu'],
});
let failed = false;
mkdirSync(resolve(root, 'reports'), { recursive: true });
try {
  const only = process.env.LH_PAGES?.split(',').filter(Boolean);
  for (const hash of only?.length ? only : PAGES) {
    const url = `http://localhost:${PORT}/${hash}`;
    const r = await lighthouse(url, {
      port: chrome.port,
      output: 'html',
      logLevel: 'error',
      onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
    });
    if (!r) throw new Error('Lighthouse không trả kết quả');
    const name = hash.replace(/[#/]+/g, '-').replace(/^-|-$/g, '') || 'home';
    writeFileSync(resolve(root, `reports/lighthouse-${name}.html`), r.report as string);
    const lcp = r.lhr.audits['largest-contentful-paint-element']?.details as
      { items?: { items?: { node?: { snippet?: string } }[] }[] } | undefined;
    const lcpNode = lcp?.items?.[0]?.items?.[0]?.node?.snippet;
    const scores = Object.fromEntries(
      Object.values(r.lhr.categories).map((c) => [c.id, Math.round((c.score ?? 0) * 100)]),
    );
    const bad = Object.entries(scores).filter(([, v]) => v < MIN);
    console.log(`${bad.length ? '✗' : '✓'} ${hash.padEnd(26)} ${JSON.stringify(scores)}`);
    if (bad.length) {
      failed = true;
      if (lcpNode) console.log(`    LCP: ${lcpNode.slice(0, 120)}`);
      for (const a of Object.values(r.lhr.audits))
        if (
          a.score !== null &&
          a.score < 0.9 &&
          a.scoreDisplayMode !== 'informative' &&
          a.scoreDisplayMode !== 'manual'
        )
          console.log(`    - ${a.id}: ${a.title} (${a.displayValue ?? a.score})`);
    }
  }
} finally {
  chrome.kill();
  server.kill();
}
if (failed) process.exit(1);
