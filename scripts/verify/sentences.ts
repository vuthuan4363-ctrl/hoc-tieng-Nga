/**
 * Gom mọi **câu tiếng Nga chắc chắn đúng** trong nội dung (không gồm đáp án sai cố ý, câu có chỗ trống, từ đơn), kèm
 * bản dịch nếu có. Dùng cho các bước kiểm chéo lúc build (PLAN-B1 mục 8.2): LanguageTool, kho câu, dịch ngược.
 *   npx tsx scripts/verify/sentences.ts > .cache/verify/sentences.json
 *
 * Mỗi mục: { ru (có trọng âm), plain (bỏ trọng âm), vi?, level, kind, sources[] } — gộp theo `plain`.
 */
import { readFileSync } from 'node:fs';
import { globSync } from 'node:fs';
import { stripStress } from '../../src/lib/russian';

export interface Sentence {
  ru: string;
  plain: string;
  vi?: string;
  level: string;
  kind: string;
  /** Mẩu đáp án, không phải câu trọn vẹn (bỏ qua luật viết hoa đầu câu). */
  fragment?: boolean;
  sources: string[];
}

const CYR = /[А-Яа-яЁё]/;
/** Câu: có ít nhất 2 từ tiếng Nga (bỏ từ đơn, bảng biến cách). */
const isSentence = (s: string) =>
  CYR.test(s) &&
  !/[A-Za-z\u00C0-\u024F\u0250-\u02AF\u1E00-\u1EFF]/.test(s) && // chữ Latin: lời giải thích tiếng Việt hoặc phiên âm IPA, không phải câu tiếng Nga
  s
    .trim()
    .split(/\s+/)
    .filter((w) => CYR.test(w)).length >= 2 &&
  !s.includes('[[');
/** Mẩu đáp án (không viết hoa đầu, không có dấu câu cuối), không phải câu trọn vẹn. */
const isFragment = (s: string) => /^[а-яё]/.test(s.trim()) && !/[.!?…»]$/.test(s.trim());

/** Đường dẫn (bỏ chỉ số mảng) → loại câu, chỉ những chỗ chắc chắn là câu đúng. */
const PAIRED: Record<string, string> = {
  'vocab[].examples[]': 'example',
  'entries[].examples[]': 'example',
  'dialogue.lines[]': 'dialogue',
  'listening.natural.lines[]': 'listening',
  'grammar[].blocks[].items[]': 'grammar',
  'speaking.lines[]': 'speaking',
  'paragraphs[]': 'reading',
  'roleplay[].turns[]': 'roleplay',
  'roleplay[].turns[].choices[]': 'roleplay',
  'sections[].speaking[].sample[]': 'exam',
};
const LOOSE: Record<string, string> = {
  'practice[].answers[]': 'answer',
  'summary.test[].answers[]': 'answer',
  'writing.exercises[].answers[]': 'writing',
  'listening.exercises[].audio.ru': 'listening',
  'sections[].exercises[].audio.ru': 'listening',
  'questions[].text': 'reading',
};

function levelOf(file: string, data: unknown): string {
  const m =
    /content\/(a0|a1|a2|b1|b2|c1|c2)\//.exec(file) ??
    /\/(a0|a1|a2|b1|b2|c1|c2)(\.json|\/)/.exec(file);
  if (m) return m[1]!;
  const lv = (data as { level?: string })?.level;
  return typeof lv === 'string' ? lv : '?';
}

export function collectSentences(root = '.'): Sentence[] {
  const out = new Map<string, Sentence>();
  const add = (ru: string, vi: string | undefined, level: string, kind: string, src: string) => {
    if (!isSentence(ru)) return;
    const plain = stripStress(ru).trim();
    const cur = out.get(plain);
    if (cur) {
      if (!cur.vi && vi) cur.vi = vi;
      if (cur.sources.length < 5) cur.sources.push(src);
      return;
    }
    out.set(plain, {
      ru,
      plain,
      vi,
      level,
      kind,
      ...(isFragment(plain) ? { fragment: true } : {}),
      sources: [src],
    });
  };
  const files = globSync('content/**/*.json', { cwd: root }).filter(
    (f) => !/_generated|schema|config|audio\//.test(f),
  );
  for (const file of files.sort()) {
    const data = JSON.parse(readFileSync(`${root}/${file}`, 'utf8')) as unknown;
    const level = levelOf(file, data);
    const walk = (v: unknown, path: string, shape: string) => {
      if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`, `${shape}[]`));
      else if (v && typeof v === 'object') {
        const o = v as Record<string, unknown>;
        const kind = PAIRED[shape];
        if (kind && typeof o.ru === 'string' && o.verdict !== 'wrong') {
          const vi = Array.isArray(o.vi) ? String(o.vi[0]) : (o.vi as string | undefined);
          add(o.ru, vi, level, kind, `${file}#${path}`);
        }
        // Lựa chọn đúng của câu trắc nghiệm có câu đầy đủ.
        if (shape.endsWith('options[]') && o.correct === true && typeof o.text === 'string')
          add(o.text, undefined, level, 'answer', `${file}#${path}`);
        for (const [k, x] of Object.entries(o))
          walk(x, path ? `${path}.${k}` : k, shape ? `${shape}.${k}` : k);
      } else if (typeof v === 'string') {
        const kind = LOOSE[shape];
        // Chỉ lấy đáp án đầu tiên (đáp án chuẩn); các đáp án sau là biến thể chấp nhận được.
        if (kind && (!shape.endsWith('answers[]') || path.endsWith('[0]')))
          add(v, undefined, level, kind, `${file}#${path}`);
      }
    };
    walk(data, '', '');
  }
  return [...out.values()];
}

if (process.argv[1]?.endsWith('sentences.ts'))
  process.stdout.write(JSON.stringify(collectSentences(), null, 1));
