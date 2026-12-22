/**
 * Audio chỉ được tải khi cần (yêu cầu của chủ dự án, 2026-12-22):
 * - service worker không precache audio hay dữ liệu Unit;
 * - mở app không tải audio nào;
 * - mở một Unit thì chỉ tải audio của chính Unit đó.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, gotoApp, test } from './fixtures';

test('service worker chỉ precache vỏ app, không precache audio và dữ liệu', () => {
  const sw = readFileSync(join(process.cwd(), 'dist', 'sw.js'), 'utf8');
  const urls = [...sw.matchAll(/\{url:"([^"]+)",revision/g)].map((m) => m[1]!);
  expect(urls.length).toBeGreaterThan(0);
  expect(urls.filter((u) => /(^|\/)(audio|data)\//.test(u) || u.endsWith('.mp3'))).toEqual([]);
});

test('mở app không tải audio; mở Unit chỉ tải audio của Unit đó', async ({ page }) => {
  const audio: string[] = [];
  page.on('request', (r) => {
    const u = new URL(r.url());
    if (u.pathname.includes('/audio/')) audio.push(u.pathname);
  });
  await gotoApp(page, '/');
  await gotoApp(page, '/learn');
  await expect(page.getByRole('heading', { name: 'Lộ trình học' })).toBeVisible();
  expect(audio, 'Trang chủ và Lộ trình không được tải audio').toEqual([]);

  await gotoApp(page, '/unit/a0-01/goals');
  await expect(page.getByText(/Bài này đã lưu để học offline/)).toBeVisible({ timeout: 30_000 });
  const manifest = await page.evaluate(async () => {
    const r = await fetch('data/a0/audio.json');
    return (await r.json()) as Record<string, { files: string[] }>;
  });
  const own = new Set(manifest['a0-01']!.files.map((f) => f.split('/').pop()));
  const got = new Set(audio.map((p) => p.split('/').pop()));
  expect(got.size).toBe(own.size);
  expect(
    [...got].filter((f) => !own.has(f)),
    'Chỉ tải audio của Unit đang mở',
  ).toEqual([]);
});
