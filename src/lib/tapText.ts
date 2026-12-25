/**
 * «Chạm chữ Nga để nghe» trong bài tập: chữ nào chạm được, và chữ đó ứng với đoạn audio nào.
 * Dùng chung cho app (src/features/exercises/tapAudio.ts) và script sinh audio (scripts/lib/content.ts),
 * để mọi chữ chạm được đều có file audio đóng gói sẵn.
 */
import type { Exercise } from '../../content/schema';

/** Dạng bài mà phát âm lựa chọn sẽ lộ đáp án hoặc làm mất ý nghĩa bài. */
const NO_TAP: ReadonlySet<Exercise['type']> = new Set([
  'listen-choose',
  'dictation',
  'minimal-pair',
  'stress',
]);

export function tapAllowed(ex: Exercise): boolean {
  if (NO_TAP.has(ex.type)) return false;
  // Trắc nghiệm có audio là bài nghe.
  if ('audio' in ex && ex.audio) return false;
  return true;
}

/**
 * Chữ có nên đọc không: tiếng Nga (ít nhất 90% chữ cái là Kirin), có từ hai chữ cái trở lên (không đọc chữ
 * cái lẻ), không phải phiên âm trong ngoặc vuông, câu có chỗ trống hay nhãn có chữ số.
 */
export function speakable(text: string): boolean {
  const t = text.trim();
  // Chữ số: nhãn như «ИК-1», không phải chữ để đọc.
  if (!t || /[[\]_…/\d]/.test(t)) return false;
  const letters = t.match(/\p{L}/gu) ?? [];
  const cyr = t.match(/[а-яё]/giu) ?? [];
  return letters.length >= 2 && cyr.length / letters.length >= 0.9;
}

/**
 * Dạng để đọc: bỏ phần gợi ý trong ngoặc tròn («е́здить (мы)» đọc là «е́здить») và dấu câu dính ở đầu / cuối
 * (ô chữ «Москве́.» trong bài xếp câu đọc là «Москве́»).
 */
export function tapForm(text: string): string {
  return text
    .replace(/\s*\([^)]*\)/gu, '')
    .trim()
    .replace(/^[«"(—–-]+|[.,!?;:»")—–-]+$/gu, '');
}

/** Cột phải của bài nối cặp là tiếng Nga khi mọi mục bên phải đều có chữ Kirin. */
export function matchRightIsRu(pairs: readonly { right: string }[]): boolean {
  return pairs.every((p) => /[а-яё]/i.test(p.right));
}

/** Mọi chữ người học có thể chạm để nghe trong một bài tập (đã qua tapForm, chỉ chữ đọc được). */
export function tapTexts(ex: Exercise): string[] {
  if (!tapAllowed(ex)) return [];
  const raw: string[] = [];
  switch (ex.type) {
    case 'mcq':
      raw.push(...ex.options.map((o) => o.text));
      break;
    case 'aspect':
      for (const g of ex.gaps) raw.push(g.ipf, g.pf);
      break;
    case 'match':
      raw.push(...ex.pairs.map((p) => p.left));
      if (matchRightIsRu(ex.pairs)) raw.push(...ex.pairs.map((p) => p.right));
      break;
    case 'order-words':
      raw.push(...ex.sentence.split(/\s+/));
      break;
    case 'fix-error':
      raw.push(...ex.sentence.split(/\s+/));
      break;
    default:
      break;
  }
  return [...new Set(raw.map(tapForm).filter(speakable))];
}
