/**
 * Giải thích cụ thể khi người học trả lời sai — dùng chung cho các dạng bài không có lời giải thích
 * soạn sẵn cho từng lựa chọn (nối cặp, sắp xếp từ/đoạn, đánh trọng âm, gõ một từ).
 * Giọng văn theo DESIGN.md: nói rõ chỗ sai và cái đúng, không bao giờ chỉ «Sai».
 */
import { isRuVowel, stripStress, stressedVowelIndex } from './russian';

const q = (s: string) => `«${stripStress(s)}»`;

/** Nối cặp: chọn `chosen` (chỉ số cặp của mục phải) cho mục trái `left`. */
export function explainMatch(
  pairs: readonly { left: string; right: string }[],
  left: number,
  chosen: number,
): string {
  const L = pairs[left]!;
  const C = pairs[chosen]!;
  return `${q(L.left)} là ${q(L.right)}, không phải ${q(C.right)}. ${q(C.right)} đi với ${q(C.left)}.`;
}

export type MatchKind = 'meaning' | 'sound' | 'pair';

/** Loại bài nối cặp: theo trường `kind`, nếu không có thì đoán từ dữ liệu và lời hướng dẫn. */
export function matchKind(ex: {
  kind?: MatchKind | undefined;
  instruction?: string | undefined;
  pairs: readonly { right: string }[];
}): MatchKind {
  if (ex.kind) return ex.kind;
  if (ex.pairs.every((p) => /[а-яё]/i.test(p.right))) return 'pair';
  if (/\bâm\b|cách đọc|phát âm/i.test(ex.instruction ?? '')) return 'sound';
  return 'meaning';
}

/** Nhãn hai cột và lời hướng dẫn ẩn (cho trình đọc màn hình) theo loại bài nối cặp. */
export const MATCH_LABELS: Record<MatchKind, { left: string; right: string; hint: string }> = {
  meaning: {
    left: 'Tiếng Nga',
    right: 'Nghĩa',
    hint: 'Chọn một mục ở cột trái rồi chọn nghĩa tương ứng ở cột phải.',
  },
  sound: {
    left: 'Chữ',
    right: 'Âm, cách đọc',
    hint: 'Chọn một chữ ở cột trái rồi chọn âm hoặc cách đọc tương ứng ở cột phải.',
  },
  pair: {
    left: 'Cột trái',
    right: 'Cột phải',
    hint: 'Chọn một mục ở cột trái rồi chọn mục đi cặp với nó ở cột phải.',
  },
};

/** Hai mục phải có cùng chữ thì chọn mục nào cũng là đúng. */
export function sameRight(pairs: readonly { right: string }[], a: number, b: number): boolean {
  return stripStress(pairs[a]!.right).trim() === stripStress(pairs[b]!.right).trim();
}

const ORDINAL = ['đầu tiên', 'thứ hai', 'thứ ba', 'thứ tư', 'thứ năm', 'thứ sáu', 'thứ bảy'];
const nth = (i: number) => ORDINAL[i] ?? `thứ ${i + 1}`;

function clip(s: string, n = 48): string {
  const t = stripStress(s);
  return t.length > n ? `${t.slice(0, n - 1).trimEnd()}…` : t;
}

/**
 * Sắp xếp đoạn văn: `order[pos]` là chỉ số câu (theo thứ tự đúng) đang đứng ở vị trí `pos`.
 * Trả về một câu cho mỗi câu đặt sai chỗ (tối đa `max`), kèm gợi ý mạch nối.
 */
export function explainParagraphOrder(
  items: readonly string[],
  order: readonly number[],
  max = 3,
): string[] {
  const out: string[] = [];
  const wrong = order.map((it, pos) => ({ it, pos })).filter(({ it, pos }) => it !== pos);
  for (const { it, pos } of wrong.slice(0, max)) {
    const after = it > 0 ? ` — nó nối tiếp câu «${clip(items[it - 1]!)}»` : ' — đây là câu mở đầu';
    out.push(`Câu «${clip(items[it]!)}» bạn xếp ${nth(pos)}, đúng ra là câu ${nth(it)}${after}.`);
  }
  if (wrong.length > max) out.push(`Còn ${wrong.length - max} câu khác cũng chưa đúng vị trí.`);
  return out;
}

/** Sắp xếp từ thành câu: chỉ ra vị trí đầu tiên lệch (các từ giống hệt câu mẫu, chỉ khác trật tự). */
export function explainWordOrder(given: readonly string[], expected: readonly string[]): string {
  const norm = (w: string) =>
    stripStress(w)
      .toLowerCase()
      .replace(/[.,!?;:«»"—–-]+/g, '');
  const i = expected.findIndex((w, k) => norm(w) !== norm(given[k] ?? ''));
  if (i < 0) return 'Trật tự từ chưa đúng.';
  const lead = i === 0 ? 'Câu nên bắt đầu bằng' : `Sau ${q(expected[i - 1]!)} nên là`;
  return `${lead} ${q(expected[i]!)}, bạn đặt ${q(given[i] ?? '')}.`;
}

/** Nguyên âm thứ `idx` (đếm từ 0) trong từ. */
function vowelAt(word: string, idx: number): string {
  return [...stripStress(word)].filter(isRuVowel)[idx] ?? '';
}

/** Đánh trọng âm: người học bấm nguyên âm thứ `picked`. */
export function explainStress(word: string, picked: number): string {
  const ans = stressedVowelIndex(word) ?? 0;
  const syll = (k: number) => `âm tiết thứ ${k + 1}`;
  const reduce =
    vowelAt(word, picked).toLowerCase() === 'о'
      ? ' Chữ о không nhấn đọc nhẹ thành [а], nên nghe khác hẳn.'
      : '';
  return `${q(word)}: bạn nhấn «${vowelAt(word, picked)}» (${syll(picked)}), trọng âm đúng ở «${vowelAt(word, ans)}» (${syll(ans)}) — ${word}.${reduce}`;
}

/** Những cặp chữ người Việt hay lẫn (mục 4.3 của tài liệu yêu cầu). */
const CONFUSABLE: [string, string, string][] = [
  ['ы', 'и', 'ы đọc sâu trong họng, и đọc như «i»'],
  ['ш', 'щ', 'ш cứng, щ mềm và kéo dài'],
  ['ж', 'з', 'ж là âm uốn lưỡi, з như «d» nhẹ (z)'],
  ['б', 'п', 'б hữu thanh, п vô thanh'],
  ['е', 'э', 'е làm mềm phụ âm trước, э thì không'],
  ['о', 'а', 'о không nhấn vẫn viết о dù đọc [а]'],
  ['ь', 'ъ', 'ь là dấu mềm, ъ là dấu cứng'],
  ['л', 'ль', 'л cứng, ль mềm'],
];

/**
 * Một từ gõ sai, không phải lỗi đuôi: chỉ ra chữ khác đầu tiên nếu hai từ gần giống nhau,
 * kèm lưu ý nếu đó là cặp chữ người Việt hay lẫn. Trả về null nếu hai từ khác hẳn nhau.
 */
export function explainSpelling(given: string, expected: string): string | null {
  const g = [...stripStress(given).toLowerCase()];
  const e = [...stripStress(expected).toLowerCase()];
  if (!g.length || !e.length) return null;
  let i = 0;
  while (i < g.length && i < e.length && g[i] === e[i]) i++;
  let j = 0;
  while (j < g.length - i && j < e.length - i && g[g.length - 1 - j] === e[e.length - 1 - j]) j++;
  const gd = g.slice(i, g.length - j).join('');
  const ed = e.slice(i, e.length - j).join('');
  // Chỉ coi là «gần giống» khi phần khác biệt ngắn và phần giống nhau chiếm đa số.
  if (gd.length > 2 || ed.length > 2 || i + j < Math.max(g.length, e.length) / 2) return null;
  const where = `chữ thứ ${i + 1}`;
  const what = !gd ? `thiếu «${ed}»` : !ed ? `thừa «${gd}»` : `«${gd}» → «${ed}»`;
  const pair = CONFUSABLE.find(([a, b]) => (gd === a && ed === b) || (gd === b && ed === a));
  return `Bạn viết «${g.join('')}», cần ${q(expected)}: ${what} ở ${where}.${pair ? ` Lưu ý: ${pair[2]}.` : ''}`;
}

/** Bổ sung cho chỗ trống khi câu trả lời không thuộc «bẫy» soạn sẵn: nhắc lại yêu cầu và đáp án. */
export function explainGap(gap: {
  answers: readonly string[];
  base?: string;
  form?: string;
  hint?: string;
}): string | null {
  const a = q(gap.answers[0]!);
  if (gap.base && gap.form) return `Cần ${q(gap.base)} ở dạng «${gap.form}»: ${a}.`;
  if (gap.hint) return `Gợi ý: ${gap.hint} → ${a}.`;
  return null;
}
