/**
 * Gom mọi từ tiếng Nga CÓ TRỌNG ÂM trong nội dung (kèm nơi xuất hiện và ngữ cảnh) và mọi ô bảng 6 cách,
 * ghi ra .cache/verify/stressed.json cho scripts/verify/verify_stress.py.
 *
 * Ngữ cảnh của mỗi lần xuất hiện:
 *  - «cố ý sai»: lựa chọn sai (correct: false), câu trả lời bẫy (traps[].answer), từ cần sửa của bài «sửa lỗi».
 *    Trọng âm sai ở đây có thể là chủ đích nếu bài tập nói về trọng âm.
 *  - «trích»: nằm trong «…» ở văn bản thường (có thể là cách đọc sai được nêu để cảnh báo).
 *  - còn lại: bình thường.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { lookupKey, nfc, tokenize } from '../../src/lib/russian';
import { NON_TEXT_KEYS, ROOT, dictionaryItems, loadContent, walkStrings } from '../lib/content';

interface Seen {
  key: string;
  where: string[];
  normal: number;
  quoted: number;
  wrong: number;
  wrongWhere: string[];
  /** Có lần «cố ý sai» nằm trong bài về trọng âm. */
  stressTopic: boolean;
}
const words = new Map<string, Seen>();

/** Lấy giá trị theo đường dẫn kiểu walkStrings: "practice[3].options[1].text". */
function at(root: unknown, path: string): unknown {
  let cur: unknown = root;
  for (const m of path.matchAll(/([^.[\]]+)|\[(\d+)\]/g)) {
    if (cur == null || typeof cur !== 'object') return undefined;
    cur =
      m[2] !== undefined
        ? (cur as unknown[])[Number(m[2])]
        : (cur as Record<string, unknown>)[m[1]!];
  }
  return cur;
}
const parentPath = (path: string) => path.replace(/(\.[^.[\]]+|\[\d+\])$/, '');

/** 'all' = cả chuỗi là dạng cố ý sai; số = chỉ từ ở vị trí đó (bài «sửa lỗi»); null = bình thường. */
function wrongContext(root: unknown, path: string, key: string): 'all' | number | null {
  if (/\.traps\[\d+\]\.answer$/.test(path)) return 'all';
  const parent = at(root, parentPath(path)) as Record<string, unknown> | undefined;
  if (!parent) return null;
  if (/options\[\d+\]\.text$/.test(path) && parent.correct === false) return 'all';
  if (key === 'sentence' && parent.type === 'fix-error' && typeof parent.errorIndex === 'number')
    return parent.errorIndex;
  return null;
}

/** Bài tập gần nhất chứa đường dẫn này có phải bài về trọng âm không. */
function aboutStress(root: unknown, path: string): boolean {
  let p = path;
  for (;;) {
    const up = parentPath(p);
    if (up === p) return false; // tới gốc: khoá cấp trên cùng không có dấu . hay [ ]
    p = up;
    const o = at(root, p);
    if (o && typeof o === 'object' && 'type' in o && 'id' in o) {
      const ex = o as Record<string, unknown>;
      return (
        ex.type === 'stress' ||
        ex.skill === 'pronunciation' ||
        /trọng âm|nhấn/i.test(JSON.stringify(ex))
      );
    }
  }
  return false;
}

const visit = (file: string, obj: unknown) =>
  walkStrings(obj, (raw, path, key) => {
    if (NON_TEXT_KEYS.has(key)) return;
    const s = nfc(raw);
    const ctx = wrongContext(obj, path, key);
    const errorWord =
      typeof ctx === 'number' ? (s.split(' ')[ctx] ?? '').replace(/[.,!?;:«»"()—]/g, '') : null;
    const spans = [...s.matchAll(/«[^»]*»/g)].map((m) => [m.index, m.index + m[0].length]);
    let pos = 0;
    for (const t of tokenize(s)) {
      const start = pos;
      pos += t.text.length;
      if (!t.ru) continue;
      const w = nfc(t.text);
      const cur = words.get(w) ?? {
        key: lookupKey(w),
        where: [],
        normal: 0,
        quoted: 0,
        wrong: 0,
        wrongWhere: [],
        stressTopic: false,
      };
      if (ctx === 'all' || (errorWord !== null && errorWord === w)) {
        cur.wrong++;
        cur.stressTopic ||= aboutStress(obj, path);
        if (cur.wrongWhere.length < 3) cur.wrongWhere.push(`${file}#${path}`);
      } else {
        cur.normal++;
        if (spans.some(([a, b]) => start > a! && start < b!)) cur.quoted++;
        if (cur.where.length < 6) cur.where.push(`${file}#${path}`);
      }
      words.set(w, cur);
    }
  });
const c = loadContent();
for (const u of c.units) visit(u.file, u.data);
for (const l of c.lexicons) visit(l.file, l.data);
for (const r of c.references) visit(r.file, r.data);
for (const p of c.placements) visit(p.file, p.data);
for (const e of c.exams) visit(e.file, e.data);
for (const st of c.stories) visit(st.file, st.data);
if (c.demo) visit(c.demo.file, c.demo.data);
for (const L of c.levels) visit('content/levels', { exam: L.exam, canDo: L.canDo });

const cases = dictionaryItems(c).flatMap(({ entry, file }) =>
  entry.cases
    ? [{ id: entry.id, ru: entry.ru, file, sg: entry.cases.sg ?? null, pl: entry.cases.pl ?? null }]
    : [],
);
const out = join(ROOT, '.cache', 'verify');
mkdirSync(out, { recursive: true });
writeFileSync(
  join(out, 'stressed.json'),
  JSON.stringify({ words: Object.fromEntries(words), cases }, null, 1),
);
console.log(`${words.size} dạng viết khác nhau, ${cases.length} bảng 6 cách.`);
