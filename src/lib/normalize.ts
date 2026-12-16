/**
 * Chuẩn hoá đáp án để so sánh.
 *
 * Quy tắc (mục 5 của yêu cầu):
 * - bỏ qua dấu trọng âm;
 * - coi е và ё là một (nhưng vẫn báo nếu người học viết thiếu ё);
 * - bỏ qua hoa/thường;
 * - bỏ qua dấu câu thừa và khoảng trắng thừa.
 */
import { stripStress } from './russian';

const PUNCT_RE = /[.,!?;:…«»"“”„'’‘()[\]{}—–\-/\\]/g;

export interface NormalizeOptions {
  /** Giữ phân biệt е/ё (dùng để phát hiện thiếu ё). Mặc định false. */
  keepYo?: boolean;
}

export function normalizeAnswer(input: string, opts: NormalizeOptions = {}): string {
  let s = stripStress(input.normalize('NFC')).toLowerCase();
  // Dấu gạch nối trong từ (кто-нибудь) được giữ thành khoảng trắng để không dính chữ.
  s = s.replace(PUNCT_RE, ' ');
  if (!opts.keepYo) s = s.replace(/ё/g, 'е');
  return s.replace(/\s+/g, ' ').trim();
}

/** Khoảng cách Levenshtein (dùng để nhận diện lỗi chính tả nhẹ). */
export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  const A = [...a];
  const B = [...b];
  if (A.length === 0) return B.length;
  if (B.length === 0) return A.length;
  let prev = Array.from({ length: B.length + 1 }, (_, i) => i);
  for (let i = 1; i <= A.length; i++) {
    const cur = [i];
    for (let j = 1; j <= B.length; j++) {
      const cost = A[i - 1] === B[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j]! + 1, cur[j - 1]! + 1, prev[j - 1]! + cost);
    }
    prev = cur;
  }
  return prev[B.length]!;
}

/** Bỏ dấu tiếng Việt (để tìm kiếm không dấu). */
export function stripVietnamese(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .normalize('NFC');
}
