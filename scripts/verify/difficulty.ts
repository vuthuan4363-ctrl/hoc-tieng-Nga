/**
 * Bước 9 (PLAN-B1 mục 8.2): độ khó văn bản — bài đọc, hội thoại, bài nghe có vừa cấp không.
 *   npx tsx scripts/verify/difficulty.ts   → content/_generated/difficulty.json
 *
 * Với mỗi văn bản: số từ, độ dài câu trung bình và dài nhất, **tỉ lệ từ đã biết** = từ đã học tới chỗ văn bản xuất
 * hiện (Unit trước hoặc chính Unit đó; mục từ điển bổ sung cùng cấp trở xuống), cộng từ có chú giải trong bài, cộng
 * tên riêng viết hoa giữa câu. Đánh dấu khi tỉ lệ dưới 95% (PLAN-B1 mục 8.2) hoặc câu trung bình dài hơn mức của cấp.
 * Văn bản ngắn (dưới SHORT từ) chỉ bị đánh dấu khi có từ 2 từ chưa học trở lên: với 3–30 từ, một từ lạ đã kéo tỉ lệ
 * xuống dưới 95%.
 * Văn bản đã xem và giữ nguyên: content/verify/difficulty-ignore.json (id + lý do).
 * Mức độ dài câu là ước lượng của dự án (không lấy từ văn bản chính thức), chỉnh ở MAX_AVG bên dưới.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { LEVELS, type Level } from '../../content/schema';
import { lookupKey, tokenize } from '../../src/lib/russian';
import { dictionaryItems, loadContent } from '../lib/content';
import { DictIndex, loadMorph } from '../lib/dict';

const MIN_KNOWN = 0.95;
const SHORT = 40;
const ignore = existsSync('content/verify/difficulty-ignore.json')
  ? (
      JSON.parse(readFileSync('content/verify/difficulty-ignore.json', 'utf8')) as {
        ignore: { id: string; reason: string }[];
      }
    ).ignore
  : [];
/** Độ dài câu trung bình tối đa (số từ) theo cấp — ước lượng của dự án. */
const MAX_AVG: Record<Level, number> = { a0: 6, a1: 9, a2: 12, b1: 16, b2: 20, c1: 24, c2: 30 };

const c = loadContent();
const morph = loadMorph();
const dict = new DictIndex(dictionaryItems(c));
const unitIndex = new Map(c.units.map((u, i) => [u.data.id, i]));

interface Text {
  id: string;
  kind: string;
  level: Level;
  /** Vị trí Unit cuối cùng người học đã học khi gặp văn bản. */
  upTo: number;
  text: string;
  gloss: Set<string>;
}
const texts: Text[] = [];
for (const { data: u } of c.units) {
  const at = unitIndex.get(u.id)!;
  const add = (kind: string, text: string) =>
    text.trim() &&
    texts.push({ id: `${u.id} · ${kind}`, kind, level: u.level, upTo: at, text, gloss: new Set() });
  add('hội thoại', u.dialogue.lines.map((l) => l.ru).join(' '));
  // Nhiều câu hỏi của một bài nghe dùng chung một đoạn audio: chỉ tính mỗi đoạn một lần.
  const heard = new Set<string>();
  for (const [i, ex] of (u.listening?.exercises ?? []).entries()) {
    const ru = (ex as { audio?: { ru?: string } }).audio?.ru;
    if (ru && !heard.has(ru)) {
      heard.add(ru);
      add(`bài nghe ${i + 1}`, ru);
    }
  }
}
for (const { data: st } of c.stories) {
  const gloss = new Set(
    st.glossary.flatMap((g) => tokenize(g.ru).flatMap((t) => (t.ru ? [lookupKey(t.text)] : []))),
  );
  texts.push({
    id: `${st.id} · ${st.titleRu}`,
    kind: 'truyện',
    level: st.level,
    upTo: unitIndex.get(st.after) ?? Infinity,
    text: st.paragraphs.map((p) => p.ru).join(' '),
    gloss,
  });
}

function known(word: string, sentenceStart: boolean, t: Text): boolean {
  const k = lookupKey(word);
  if (t.gloss.has(k)) return true;
  // Tên riêng: viết hoa ở giữa câu và không có trong từ điển.
  const hits = dict.resolve(k, morph);
  if (!hits.length) return !sentenceStart && /^[А-ЯЁ]/.test(word);
  return hits.some((h) =>
    h.unit === null
      ? LEVELS.indexOf(h.level) <= LEVELS.indexOf(t.level)
      : (unitIndex.get(h.unit) ?? Infinity) <= t.upTo,
  );
}

const rows = texts.map((t) => {
  const sentences = t.text.split(/(?<=[.!?…])\s+/).filter((s) => /[А-Яа-яЁё]/.test(s));
  let words = 0;
  let ok = 0;
  let longest = 0;
  const unknown = new Set<string>();
  for (const s of sentences) {
    // Bỏ từ một chữ (а, и, в, с…) như validate:content.
    const toks = tokenize(s).filter((x) => x.ru && x.text.length > 1);
    longest = Math.max(longest, toks.length);
    toks.forEach((x, i) => {
      words++;
      if (known(x.text, i === 0, t)) ok++;
      else unknown.add(x.text);
    });
  }
  const avg = sentences.length ? words / sentences.length : 0;
  const ratio = words ? ok / words : 1;
  const reasons: string[] = [];
  const distinct = new Set([...unknown].map((w) => lookupKey(w.toLowerCase()))).size;
  if (ratio < MIN_KNOWN && (words >= SHORT || distinct >= 2))
    reasons.push(`từ đã biết ${(ratio * 100).toFixed(1)}% < ${MIN_KNOWN * 100}%`);
  if (avg > MAX_AVG[t.level])
    reasons.push(`câu trung bình ${avg.toFixed(1)} từ > ${MAX_AVG[t.level]}`);
  return {
    id: t.id,
    kind: t.kind,
    level: t.level,
    words,
    sentences: sentences.length,
    avgSentence: Math.round(avg * 10) / 10,
    longestSentence: longest,
    knownPct: Math.round(ratio * 1000) / 10,
    unknown: [...unknown].slice(0, 10),
    flag: reasons,
  };
});
const ignoredIds = new Set(ignore.map((i) => i.id));
const flagged = rows.filter((r) => r.flag.length && !ignoredIds.has(r.id));
const unusedIgnore = ignore.filter((i) => !rows.some((r) => r.id === i.id && r.flag.length));
writeFileSync(
  'content/_generated/difficulty.json',
  JSON.stringify(
    {
      minKnown: MIN_KNOWN,
      short: SHORT,
      maxAvgSentence: MAX_AVG,
      flagged: flagged.length,
      ignored: rows.filter((r) => r.flag.length && ignoredIds.has(r.id)).length,
      unusedIgnore,
      texts: rows,
    },
    null,
    1,
  ) + '\n',
);
console.log(
  `${rows.length} văn bản; ${flagged.length} văn bản vượt ngưỡng; ${ignore.length - unusedIgnore.length} đã ghi lý do.`,
);
if (unusedIgnore.length)
  console.log(`${unusedIgnore.length} dòng trong difficulty-ignore.json không còn khớp.`);
for (const r of flagged)
  console.log(
    `  ${r.id}: ${r.flag.join('; ')} ${r.unknown.length ? `(${r.unknown.join(', ')})` : ''}`,
  );
