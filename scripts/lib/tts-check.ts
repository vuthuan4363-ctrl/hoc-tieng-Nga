/**
 * Kiểm tra văn bản đưa vào TTS (Silero): mọi từ tiếng Nga nhiều âm tiết phải có dấu trọng âm
 * (U+0301) hoặc ё, từ cần ё phải viết ё, dấu trọng âm phải đứng ngay sau một nguyên âm, và không có
 * chữ Latin hay tiếng Việt lẫn vào (giọng máy sẽ đọc thành tiếng lạ, ví dụ «(nữ)» trong câu bài tập).
 * Thiếu những điều này giọng máy sẽ đọc sai trọng âm — lỗi khó phát hiện khi nghe lướt.
 *
 * Dùng trong `npm run validate:content` (báo lỗi) và `npm run build:audio` (từ chối sinh audio).
 */
import {
  RU_WORD_RE,
  STRESS,
  isRuVowel,
  lookupKey,
  missingStress,
  nfc,
} from '../../src/lib/russian';

export interface TtsIssue {
  word: string;
  kind: 'stress' | 'yo' | 'misplaced' | 'latin';
  message: string;
}

/** Phần gắn bằng gạch nối luôn đọc lướt, không có trọng âm riêng (како́й-нибудь, кое-кто́). */
const CLITICS = new Set(['нибудь', 'либо', 'таки', 'кое', 'кой']);
/** Giới từ hai âm tiết đọc lướt (обо мне́, из-за дождя́). */
const UNSTRESSED = new Set([
  'обо',
  'ото',
  'изо',
  'подо',
  'надо',
  'передо',
  'предо',
  'из-за',
  'из-под',
]);

/**
 * @param yo bảng «dạng không ё → dạng có ё» (morph.json, sinh bằng pymorphy3) cho các từ
 *           mà mọi cách phân tích đều có ё.
 */
export function ttsIssues(text: string, yo: Record<string, string> = {}): TtsIssue[] {
  const out: TtsIssue[] = [];
  // Bỏ các đoạn phiên âm [ … ] (không đọc).
  const s = nfc(text).replace(/\[[^\]]*\]/g, ' ');
  const latin = s.match(/[A-Za-z\u00C0-\u024F\u1E00-\u1EFF]+/u);
  if (latin)
    out.push({
      word: latin[0],
      kind: 'latin',
      message: `văn bản TTS có chữ Latin hoặc tiếng Việt: «${latin[0]}»`,
    });
  let prev = '';
  for (const m of s.matchAll(RU_WORD_RE)) {
    const w = m[0];
    const lower = w.toLowerCase();
    // не́ был, не́ было, не́ были: trọng âm nằm ở не́, từ sau đọc lướt.
    const afterStressedNe = prev === 'не\u0301';
    prev = lower;
    const isAbbr = w.length > 1 && w === w.toUpperCase();
    if (isAbbr) continue;
    for (let i = 0; i < w.length; i++)
      if (w[i] === STRESS && !isRuVowel(w[i - 1] ?? '')) {
        out.push({
          word: w,
          kind: 'misplaced',
          message: `dấu trọng âm không đứng sau nguyên âm: «${w}»`,
        });
        break;
      }
    if (missingStress(w) && !CLITICS.has(lower) && !UNSTRESSED.has(lower) && !afterStressedNe)
      out.push({ word: w, kind: 'stress', message: `văn bản TTS thiếu dấu trọng âm: «${w}»` });
    const k = lookupKey(w);
    if (!/[ёЁ]/.test(w) && yo[k])
      out.push({ word: w, kind: 'yo', message: `văn bản TTS thiếu ё: «${w}» → «${yo[k]}»` });
  }
  return out;
}
