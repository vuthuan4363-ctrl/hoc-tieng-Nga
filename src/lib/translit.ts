/**
 * Gõ chuyển tự Latin → Kirin cho người chưa cài bàn phím Nga.
 *
 * Bảng chuyển tự (gần với kiểu "translit" phổ biến):
 *   a а   b б   v в   g г   d д   e е   yo/jo ё   zh ж   z з   i и   j й
 *   k к   l л   m м   n н   o о   p п   r р   s с   t т   u у   f ф
 *   h/kh/x х   c ц   ch ч   sh ш   shch щ   y ы   e' э   yu/ju ю   ya/ja я
 *   '  ь      ''  ъ  (hoặc #)
 *
 * Khi cần tổ hợp thật như "сх" (схема) thì gõ s + x.
 *
 * Xử lý theo từng ký tự gõ vào (`translitStep`) để có thể ghép tổ hợp
 * như z+h → ж ngay khi đang gõ.
 */

const SINGLE: Record<string, string> = {
  a: 'а',
  b: 'б',
  v: 'в',
  w: 'в',
  g: 'г',
  d: 'д',
  e: 'е',
  z: 'з',
  i: 'и',
  j: 'й',
  k: 'к',
  l: 'л',
  m: 'м',
  n: 'н',
  o: 'о',
  p: 'п',
  r: 'р',
  s: 'с',
  t: 'т',
  u: 'у',
  f: 'ф',
  h: 'х',
  x: 'х',
  c: 'ц',
  y: 'ы',
  q: 'к',
  "'": 'ь',
  '#': 'ъ',
};

/** (ký tự Kirin trước) + (chữ Latin mới) → thay thế. Thứ tự quan trọng. */
const COMBOS: Record<string, string> = {
  зh: 'ж',
  сh: 'ш',
  цh: 'ч',
  кh: 'х',
  шч: 'щ', // sh + ch
  "е'": 'э',
  ыo: 'ё',
  йo: 'ё',
  ыu: 'ю',
  йu: 'ю',
  ыa: 'я',
  йa: 'я',
  "ь'": 'ъ',
};

function isUpper(ch: string): boolean {
  return ch !== ch.toLowerCase() && ch === ch.toUpperCase();
}

function withCase(cyr: string, upper: boolean): string {
  return upper ? cyr.toUpperCase() : cyr;
}

/**
 * Thêm một ký tự gõ vào cuối chuỗi `before` và trả về chuỗi mới.
 * Ký tự không thuộc bảng (số, dấu cách, chữ Kirin…) được giữ nguyên.
 */
export function translitStep(before: string, typed: string): string {
  const lower = typed.toLowerCase();
  const prev = before.slice(-1);
  if (prev) {
    // Ghép tổ hợp: "ц" + "h" = "ч"…  Tổ hợp ch sau ш/с → щ.
    const key = prev.toLowerCase() + lower;
    const combo = COMBOS[key];
    if (combo) {
      const upper = isUpper(prev);
      let out = before.slice(0, -1) + withCase(combo, upper);
      // "ш" + "ч" → "щ"
      const k2 = out.slice(-2).toLowerCase();
      const c2 = COMBOS[k2];
      if (c2 && k2 === 'шч') out = out.slice(0, -2) + withCase(c2, isUpper(out.slice(-2, -1)));
      return out;
    }
  }
  const single = SINGLE[lower];
  if (single) {
    // Giữ hoa/thường như chữ gõ vào.
    return before + withCase(single, isUpper(typed));
  }
  return before + typed;
}

/** Chuyển cả chuỗi (dùng khi dán văn bản). */
export function translit(latin: string): string {
  let out = '';
  for (const ch of latin) out = translitStep(out, ch);
  return out;
}

/** Bảng quy tắc xem nhanh (hiện cạnh ô nhập): chữ Latin gõ vào → chữ Kirin. */
export const TRANSLIT_RULES: readonly (readonly [string, string])[] = [
  ['a', 'а'],
  ['b', 'б'],
  ['v', 'в'],
  ['g', 'г'],
  ['d', 'д'],
  ['e', 'е'],
  ['yo', 'ё'],
  ['zh', 'ж'],
  ['z', 'з'],
  ['i', 'и'],
  ['j', 'й'],
  ['k', 'к'],
  ['l', 'л'],
  ['m', 'м'],
  ['n', 'н'],
  ['o', 'о'],
  ['p', 'п'],
  ['r', 'р'],
  ['s', 'с'],
  ['t', 'т'],
  ['u', 'у'],
  ['f', 'ф'],
  ['h, kh, x', 'х'],
  ['c', 'ц'],
  ['ch', 'ч'],
  ['sh', 'ш'],
  ['shch', 'щ'],
  ['#', 'ъ'],
  ['y', 'ы'],
  ["'", 'ь'],
  ["e'", 'э'],
  ['yu', 'ю'],
  ['ya', 'я'],
];
