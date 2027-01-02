/**
 * npm run build:audio
 * Sinh audio còn thiếu cho mọi văn bản tiếng Nga trong nội dung (xem collectAudio).
 * Giọng: Silero TTS v5_6_ru (kseniya, xenia, baya), trọng âm truyền tường minh (scripts/lib/silero-text.ts).
 * File: public/audio/<cấp>/<hash>.mp3 — hash = audioKey(giọng, văn bản có trọng âm).
 * `--prune` xoá file audio không còn được dùng.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { FAST_SUFFIX, NATURAL_TEMPO } from '../content/schema';
import { audioKey } from '../src/lib/hash';
import { CONTENT, ROOT, collectAudio, loadContent } from './lib/content';
import { loadMorph } from './lib/dict';
import { toSileroText } from './lib/silero-text';
import { ttsIssues } from './lib/tts-check';

interface Override {
  match: string;
  say: string;
}
const overrides = (
  JSON.parse(readFileSync(join(CONTENT, 'audio', 'overrides.json'), 'utf8')) as {
    replacements: Override[];
  }
).replacements;

function sayText(text: string): string {
  let s = text.normalize('NFC');
  for (const o of overrides) {
    const re = new RegExp(o.match.normalize('NFC').replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    s = s.replace(re, (m) =>
      m[0] === m[0]!.toUpperCase() ? o.say[0]!.toUpperCase() + o.say.slice(1) : o.say,
    );
  }
  return s;
}

const c = loadContent();
if (c.issues.length) {
  console.error('Nội dung chưa hợp lệ — chạy npm run validate:content trước.');
  process.exit(1);
}
const items = collectAudio(c);
// Không sinh audio từ văn bản thiếu trọng âm hoặc ё: giọng máy sẽ đọc sai.
const yo = loadMorph()?.yo ?? {};
const bad = [...new Set(items.map((it) => it.text))].flatMap((t) =>
  ttsIssues(t, yo).map((i) => `${i.message} trong «${t}»`),
);
for (const o of overrides) bad.push(...ttsIssues(o.say, yo).map((i) => `overrides: ${i.message}`));
if (bad.length) {
  console.error(bad.slice(0, 20).join('\n'));
  console.error(`${bad.length} lỗi văn bản TTS — sửa nội dung rồi chạy lại.`);
  process.exit(1);
}
const AUDIO = join(ROOT, 'public', 'audio');
const wanted = new Set<string>();
const jobs: { voice: string; text: string; say: string; out: string; tempo: number }[] = [];
// `--redo <chuỗi>`: sinh lại các đoạn có chứa chuỗi này (ví dụ sau khi thêm một ngoại lệ phát âm).
const redoAt = process.argv.indexOf('--redo');
const redo = redoAt > 0 ? process.argv[redoAt + 1]?.normalize('NFC').toLowerCase() : undefined;
for (const it of items) {
  const out = join(AUDIO, it.bucket, `${audioKey(it.voice, it.text)}.mp3`);
  wanted.add(out);
  if (!existsSync(out) || (redo && it.text.normalize('NFC').toLowerCase().includes(redo)))
    jobs.push({
      // Giọng đọc nhanh («Nghe tốc độ tự nhiên»): cùng giọng Silero, ffmpeg tăng tốc, giữ cao độ.
      voice: it.voice.endsWith(FAST_SUFFIX) ? it.voice.slice(0, -FAST_SUFFIX.length) : it.voice,
      tempo: it.voice.endsWith(FAST_SUFFIX) ? NATURAL_TEMPO : 1,
      text: it.text,
      say: toSileroText(sayText(it.text)),
      out: relative(ROOT, out),
    });
}
console.log(`${items.length} đoạn audio, cần sinh mới ${jobs.length}.`);
if (jobs.length) {
  const dir = mkdtempSync(join(tmpdir(), 'htn-audio-'));
  const jobsFile = join(dir, 'jobs.json');
  writeFileSync(jobsFile, JSON.stringify(jobs));
  const py = existsSync(join(ROOT, '.venv', 'bin', 'python'))
    ? join(ROOT, '.venv', 'bin', 'python')
    : 'python3';
  execFileSync(py, [join(ROOT, 'scripts', 'tts_silero.py'), jobsFile], { stdio: 'inherit' });
  rmSync(dir, { recursive: true });
}
if (process.argv.includes('--prune') && existsSync(AUDIO)) {
  let n = 0;
  for (const bucket of readdirSync(AUDIO)) {
    // Bản thu người thật không bao giờ bị xoá tự động (validate:content cảnh báo file lệch tên).
    if (bucket === 'human') continue;
    for (const f of readdirSync(join(AUDIO, bucket))) {
      const p = join(AUDIO, bucket, f);
      if (f.endsWith('.mp3') && !wanted.has(p)) {
        rmSync(p);
        n++;
      }
    }
  }
  console.log(`Đã xoá ${n} file audio không dùng.`);
}
