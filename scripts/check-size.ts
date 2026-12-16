/**
 * Ngân sách hiệu năng (mục 3): JS tải ở lần đầu (entry + các chunk được import tĩnh) dưới 200 KB gzip.
 * Đọc dist/index.html, lần theo các import tĩnh trong từng chunk.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

const LIMIT = 200 * 1024;
const dist = resolve(import.meta.dirname, '../dist');
const html = readFileSync(resolve(dist, 'index.html'), 'utf8');
const entries = [...html.matchAll(/<script[^>]+src="\.?\/?([^"]+\.js)"/g)].map((m) => m[1]!);
const modulePreloads = [
  ...html.matchAll(/<link[^>]+rel="modulepreload"[^>]+href="\.?\/?([^"]+\.js)"/g),
].map((m) => m[1]!);

// Trang chủ được tải lười ngay khi mở app, nên tính cả chunk HomePage và phụ thuộc tĩnh của nó.
const home = readdirSync(resolve(dist, 'assets'))
  .filter((f) => /^HomePage-.*\.js$/.test(f))
  .map((f) => `assets/${f}`);

const seen = new Set<string>();
const queue = [...entries, ...modulePreloads, ...home];
while (queue.length) {
  const f = queue.shift()!;
  if (seen.has(f)) continue;
  seen.add(f);
  const code = readFileSync(resolve(dist, f), 'utf8');
  // Import tĩnh dạng: import{...}from"./x.js" hoặc import"./x.js" (không tính import() động).
  for (const m of code.matchAll(
    /(?:^|[;\s}])import\s*(?:[\w$*{}\s,]+from\s*)?["'](\.\/[^"']+\.js)["']/g,
  )) {
    queue.push(`assets/${m[1]!.slice(2)}`);
  }
}

let total = 0;
for (const f of seen) {
  const gz = gzipSync(readFileSync(resolve(dist, f))).length;
  total += gz;
  console.log(`${(gz / 1024).toFixed(1).padStart(7)} KB  ${f}`);
}
console.log(`Tổng JS lần tải đầu (gzip): ${(total / 1024).toFixed(1)} KB / ${LIMIT / 1024} KB`);
if (total > LIMIT) {
  console.error('Vượt ngân sách 200 KB gzip!');
  process.exit(1);
}
