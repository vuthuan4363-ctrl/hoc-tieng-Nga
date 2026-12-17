/**
 * npm run audio:list -- <nhóm> [<nhóm>…]
 * Xuất danh sách cần thu âm (CSV, UTF-8) cho người bản ngữ: tên file cần đặt, văn bản có trọng âm,
 * giọng máy hiện tại và nơi dùng. Nhóm là id Unit (a1-02) hoặc tiền tố (a1 = mọi Unit A1).
 * Kết quả: reports/recording/<nhóm>.csv. Xem docs/RECORDING-GUIDE.md.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { audioKey } from '../src/lib/hash';
import { ROOT, collectAudio, loadContent } from './lib/content';

const wanted = process.argv.slice(2);
if (!wanted.length) {
  console.error('Cách dùng: npm run audio:list -- a1-02   (hoặc a1 cho cả cấp)');
  process.exit(1);
}
const c = loadContent();
const unitOf = new Map(c.units.map((u) => [u.file, u.data.id]));
const items = collectAudio(c).map((it) => ({
  ...it,
  group: unitOf.get(it.source.split('#')[0]!) ?? '',
  key: audioKey(it.voice, it.text),
}));
const csv = (s: string) => `"${s.replace(/"/g, '""')}"`;
const OUT = join(ROOT, 'reports', 'recording');
mkdirSync(OUT, { recursive: true });
for (const w of wanted) {
  const rows = items.filter((it) => it.group === w || it.group.startsWith(`${w}-`));
  const seen = new Set<string>();
  const lines = ['file,text,voice,where'];
  for (const it of rows) {
    if (seen.has(it.key)) continue;
    seen.add(it.key);
    lines.push(
      [`${it.key}.mp3`, it.text, it.voice, it.source.split('#')[1] ?? ''].map(csv).join(','),
    );
  }
  const f = join(OUT, `${w}.csv`);
  writeFileSync(f, `\uFEFF${lines.join('\n')}\n`);
  console.log(`${f}: ${lines.length - 1} đoạn`);
}
