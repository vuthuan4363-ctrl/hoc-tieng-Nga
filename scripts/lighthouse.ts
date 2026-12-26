/**
 * Lighthouse trên khổ điện thoại (mặc định của Lighthouse: Moto G Power, mạng 4G chậm giả lập).
 * Yêu cầu (mục 13): ≥ 90 ở cả bốn mục Performance, Accessibility, Best Practices, SEO.
 * Cần `npm run build` trước; script tự chạy `vite preview`.
 * Chrome: biến CHROME_PATH, mặc định Chromium cài sẵn của Playwright.
 * Chạy lại vài trang: LH_PAGES='#/unit/a0-01/vocab,#/' npm run lighthouse
 *
 * Mã mời (DECISIONS mục 59): đo màn hình «Nhập mã mời» trước (trình duyệt sạch), rồi ghi trạng thái «đã nhập mã»
 * vào trình duyệt và đo các trang của app (giữ bộ nhớ giữa các lần đo). Bỏ mục SEO `is-crawlable`: web cố ý
 * chặn công cụ tìm kiếm (noindex, robots.txt) theo yêu cầu của chủ dự án.
 */
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import * as chromeLauncher from 'chrome-launcher';
import lighthouse from 'lighthouse';
import { chromium } from 'playwright';

const MIN = 90;
const PORT = 4174;
const GATE = 'gate:#/';
const PAGES = [
  GATE,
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
let unlocked = false;

/** Ghi «đã nhập mã» (mã nhận dạng đầu tiên còn hiệu lực trong danh sách của bản build) vào trình duyệt đo. */
async function unlock() {
  if (unlocked) return;
  const file = JSON.parse(readFileSync(resolve(root, 'dist/config/invites.json'), 'utf8')) as {
    codes: { id: string; revoked?: string; expires?: string }[];
  };
  const today = new Date().toISOString().slice(0, 10);
  const id = file.codes.find((c) => !c.revoked && (!c.expires || c.expires >= today))?.id;
  if (!id) throw new Error('Không có mã mời còn hiệu lực trong dist/config/invites.json');
  const browser = await chromium.connectOverCDP(`http://127.0.0.1:${chrome.port}`);
  const page = await browser.contexts()[0]!.newPage();
  await page.goto(`http://localhost:${PORT}/robots.txt`);
  await page.evaluate(
    (v) => localStorage.setItem('htn-access', v),
    JSON.stringify({ id, at: Date.now() }),
  );
  await page.close();
  await browser.close();
  unlocked = true;
}
mkdirSync(resolve(root, 'reports'), { recursive: true });
try {
  const only = process.env.LH_PAGES?.split(',').filter(Boolean);
  for (const hash of only?.length ? only : PAGES) {
    const gate = hash === GATE;
    if (!gate) await unlock();
    const url = `http://localhost:${PORT}/${gate ? '#/' : hash}`;
    const r = await lighthouse(url, {
      port: chrome.port,
      output: 'html',
      logLevel: 'error',
      onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
      skipAudits: ['is-crawlable'],
      disableStorageReset: !gate,
    });
    if (!r) throw new Error('Lighthouse không trả kết quả');
    const name = gate ? 'invite-gate' : hash.replace(/[#/]+/g, '-').replace(/^-|-$/g, '') || 'home';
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
