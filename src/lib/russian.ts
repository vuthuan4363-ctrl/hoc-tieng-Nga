/**
 * Tiện ích cho chữ tiếng Nga: trọng âm, ё, tách từ.
 * Dùng chung cho app (runtime) và script build (Node) — không phụ thuộc DOM.
 */

export const STRESS = '́';
const GRAVE = '̀';

export const RU_VOWELS = 'аеёиоуыэюяАЕЁИОУЫЭЮЯ';
const VOWEL_SET = new Set(RU_VOWELS);

export function isRuVowel(ch: string): boolean {
  return VOWEL_SET.has(ch);
}

/**
 * Bỏ dấu trọng âm (và dấu huyền phụ) khỏi chuỗi — chỉ dấu đứng sau chữ Kirin,
 * để không làm mất dấu sắc / dấu huyền của chữ tiếng Việt đứng cùng chuỗi («bố» vẫn là «bố»).
 */
export function stripStress(s: string): string {
  return s
    .normalize('NFD')
    .replace(/(\p{Script=Cyrillic})[\u0300\u0301]+/gu, '$1')
    .normalize('NFC');
}

/**
 * Chuẩn hoá về NFC nhưng giữ dấu trọng âm như ký tự kết hợp riêng.
 * (NFC sẽ gộp "и́" thành một ký tự nếu tồn tại — với Kirin thì không tồn tại,
 * nên dấu U+0301 luôn đứng riêng sau nguyên âm.)
 */
export function nfc(s: string): string {
  return s.normalize('NFC');
}

/** Số nguyên âm (âm tiết) trong một từ. */
export function countVowels(word: string): number {
  let n = 0;
  for (const ch of stripStress(word)) if (isRuVowel(ch)) n++;
  return n;
}

/**
 * Vị trí (theo thứ tự nguyên âm, bắt đầu từ 0) của nguyên âm được nhấn.
 * - Có dấu U+0301 → nguyên âm đứng ngay trước dấu.
 * - Có ё → ё luôn mang trọng âm.
 * - Từ một âm tiết → 0.
 * Trả về null nếu không xác định được.
 */
export function stressedVowelIndex(word: string): number | null {
  const s = nfc(word).normalize('NFD');
  let vowelIdx = -1;
  let yoIdx: number | null = null;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]!;
    if (ch === STRESS) {
      if (vowelIdx >= 0) return vowelIdx;
      continue;
    }
    if (ch === GRAVE) continue;
    // NFD tách ё thành е + U+0308
    if (ch === '̈') {
      if (vowelIdx >= 0 && yoIdx === null) yoIdx = vowelIdx;
      continue;
    }
    if (isRuVowel(ch)) vowelIdx++;
  }
  if (yoIdx !== null) return yoIdx;
  if (vowelIdx === 0) return 0;
  return null;
}

/** Từ có cần dấu trọng âm mà đang thiếu không? (≥ 2 nguyên âm, không có ´ và ё) */
export function missingStress(word: string): boolean {
  if (countVowels(word) < 2) return false;
  const n = nfc(word);
  if (n.includes(STRESS)) return false;
  if (/[ёЁ]/.test(n)) return false;
  return true;
}

/** Đặt dấu trọng âm vào nguyên âm thứ `index` (đếm từ 0) của từ (chưa có dấu). */
export function placeStress(word: string, index: number): string {
  const plain = stripStress(word);
  let v = -1;
  let out = '';
  for (const ch of plain) {
    out += ch;
    if (isRuVowel(ch)) {
      v++;
      if (v === index && ch !== 'ё' && ch !== 'Ё') out += STRESS;
    }
  }
  return out;
}

const CYR_LETTER = 'А-Яа-яЁё';
/** Một "từ" tiếng Nga: chữ Kirin, có thể kèm dấu trọng âm và gạch nối bên trong. */
// Dấu trọng âm (U+0301, U+0300) đứng riêng trong lớp ký tự là cố ý: chúng là dấu kết hợp đi sau nguyên âm.
export const RU_WORD_RE = new RegExp(
  // eslint-disable-next-line no-misleading-character-class
  `[${CYR_LETTER}][${CYR_LETTER}\\u0301\\u0300]*(?:-[${CYR_LETTER}][${CYR_LETTER}\\u0301\\u0300]*)*`,
  'g',
);

export interface TextToken {
  text: string;
  /** true nếu là từ tiếng Nga (có thể tra). */
  ru: boolean;
}

/**
 * Tách văn bản (có thể lẫn tiếng Việt và tiếng Nga) thành các đoạn: từ Nga và phần còn lại.
 * Không coi là "từ" (ru: false):
 * - phần phiên âm trong ngoặc vuông, ví dụ [хъраша́];
 * - mảnh từ dính dấu gạch nối, ví dụ đuôi «-ка», «здр-».
 */
export function tokenize(text: string): TextToken[] {
  const out: TextToken[] = [];
  const s = nfc(text);
  const push = (t: string, ru: boolean) => {
    if (!t) return;
    const prev = out[out.length - 1];
    if (prev && !prev.ru && !ru) prev.text += t;
    else out.push({ text: t, ru });
  };
  // Tách các đoạn phiên âm [ ... ] ra trước.
  const parts = s.split(/(\[[^\]]*\])/);
  for (const part of parts) {
    if (part.startsWith('[') && part.endsWith(']')) {
      push(part, false);
      continue;
    }
    let last = 0;
    for (const m of part.matchAll(RU_WORD_RE)) {
      const start = m.index;
      const end = start + m[0].length;
      push(part.slice(last, start), false);
      const fragment = part[start - 1] === '-' || part[end] === '-';
      push(m[0], !fragment);
      last = end;
    }
    push(part.slice(last), false);
  }
  return out;
}

/** Chỉ lấy các từ tiếng Nga trong văn bản. */
export function ruWords(text: string): string[] {
  return tokenize(text)
    .filter((t) => t.ru)
    .map((t) => t.text);
}

/** Khoá tra cứu cho một dạng từ: chữ thường, bỏ trọng âm, ё → е. */
export function lookupKey(word: string): string {
  return stripStress(word).toLowerCase().replace(/ё/g, 'е');
}
