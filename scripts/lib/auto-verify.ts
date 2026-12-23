/**
 * Kiểm chứng tự động một đơn vị nội dung (thay cho bước người bản ngữ duyệt, xem docs/VERIFY.md).
 *
 * Một đơn vị «đã kiểm chứng tự động» khi MỌI điều sau đúng với phần nội dung của nó:
 *  1. Trọng âm: mọi từ có dấu trọng âm đều khớp ít nhất một từ điển mở (OpenRussian, Wiktionary),
 *     không có từ «nghi vấn», «không nguồn nào có» hay «trích cần xem tay»
 *     (content/_generated/stress-verify.json, scripts/verify/verify_stress.py).
 *  2. Bảng 6 cách trong phần đó khớp bảng biến cách của nguồn.
 *  3. Audio: mọi đoạn giọng máy được Whisper nghe ra đúng văn bản (content/audio/asr.json),
 *     hoặc đã có bản thu người thật thay thế.
 *  4. Ngữ điệu: câu luyện ngữ điệu đạt mẫu ИК khi đo F0 (content/_generated/intonation.json).
 * Những gì máy KHÔNG kiểm được (độ tự nhiên của bản dịch, giải thích ngữ pháp) ghi trong báo cáo.
 */
import { NON_TEXT_KEYS, walkStrings } from './walk';
import { nfc, tokenize } from '../../src/lib/russian';

export interface StressVerify {
  words: Record<string, { kind: string; alt?: string[] }>;
  caseIssues: { id: string; file: string; cell: string; form: string; kind: string }[];
}
export interface AsrResult {
  files: Record<string, { ok: boolean; score: number; heard?: string }>;
}
export interface IntonationResult {
  items: Record<string, { ok: boolean; fails: string[]; text: string }>;
}
export interface AutoInputs {
  stress: StressVerify | null;
  asr: AsrResult | null;
  intonation: IntonationResult | null;
  human: Set<string>;
}
export interface AutoResult {
  ok: boolean;
  /** Lý do chưa đạt (rỗng khi ok). */
  notes: string[];
}

/** Loại kết quả đối chiếu trọng âm được coi là đạt. */
const STRESS_OK = new Set([
  'verified', // khớp cả hai nguồn
  'homograph', // khớp, nguồn kia chỉ thiếu một từ đồng tự
  'one', // chỉ một nguồn có từ này, và khớp
  'variant', // hai nguồn ghi khác nhau, nội dung khớp một nguồn (dạy cả hai)
  'distractor', // dạng sai cố ý trong bài về trọng âm
  'unmarked', // không dấu ở chỗ được phép (не́ был)
]);
const WARNING_CUE = /nhầm|đọc sai|lỗi|đừng|không phải|thay vì|hay giữ|hay đọc/i;
const STRESS_NOTE: Record<string, string> = {
  unknown: 'không từ điển nào có',
  suspect: 'lệch với từ điển',
  quoted: 'trích trong «…», cần người xem',
  fixed: 'đã sửa theo từ điển',
};

/** Các giá trị cần xem: chuỗi văn bản và mã bảng cách nằm trong `obj`. */
function strings(obj: unknown): { texts: Set<string>; ids: Set<string> } {
  const texts = new Set<string>();
  const ids = new Set<string>();
  walkStrings(obj, (s, _p, key) => {
    if (key === 'id') ids.add(s);
    if (!NON_TEXT_KEYS.has(key)) texts.add(s);
  });
  return { texts, ids };
}

/**
 * @param obj   phần nội dung (Unit, mục từ, bài tập…)
 * @param file  file chứa nó
 * @param audio các đoạn audio của file đó: văn bản → khoá audio
 */
export function autoVerify(
  obj: unknown,
  file: string,
  audio: { text: string; key: string }[],
  inp: AutoInputs,
): AutoResult {
  const notes: string[] = [];
  if (!inp.stress) return { ok: false, notes: ['chưa chạy npm run verify:stress'] };
  const { texts, ids } = strings(obj);
  const bad = new Map<string, string>();
  for (const s of texts)
    for (const t of tokenize(s)) {
      if (!t.ru) continue;
      const r = inp.stress.words[nfc(t.text)];
      // Dạng trích trong «…» ở câu cảnh báo lỗi («người Việt hay đọc nhầm «купи́шь»») là cố ý sai.
      if (r?.kind === 'quoted' && WARNING_CUE.test(s)) continue;
      if (r && !STRESS_OK.has(r.kind)) bad.set(nfc(t.text), STRESS_NOTE[r.kind] ?? r.kind);
    }
  for (const [w, why] of bad) notes.push(`trọng âm «${w}»: ${why}`);
  for (const c of inp.stress.caseIssues)
    if (c.file === file && ids.has(c.id) && c.kind !== 'one')
      notes.push(`bảng cách «${c.id}», ô ${c.cell} «${c.form}»: ${STRESS_NOTE[c.kind] ?? c.kind}`);
  const keys = audio.filter((a) => texts.has(a.text));
  if (keys.length && !inp.asr) notes.push('chưa chạy kiểm phát âm bằng Whisper');
  for (const a of keys) {
    if (inp.human.has(a.key)) continue;
    const r = inp.asr?.files[a.key];
    if (inp.asr && !r) notes.push(`audio «${a.text}»: chưa được Whisper kiểm`);
    else if (r && !r.ok) notes.push(`audio «${a.text}»: Whisper nghe thành «${r.heard ?? ''}»`);
    const ik = inp.intonation?.items[a.key];
    if (ik && !ik.ok) notes.push(`ngữ điệu «${a.text}»: ${ik.fails.join('; ')}`);
  }
  return { ok: notes.length === 0, notes: [...new Set(notes)] };
}
