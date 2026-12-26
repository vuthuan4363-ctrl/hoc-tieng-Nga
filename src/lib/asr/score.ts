/**
 * So chữ máy nghe được với câu mẫu để đưa ra GỢI Ý (không phải điểm): từ nào nghe khớp, từ nào
 * máy nghe chưa rõ. Không bao giờ kết luận «sai»: máy có thể nghe nhầm, nhất là với giọng chưa quen.
 *
 * Trước khi so: bỏ dấu trọng âm, ё → е, chữ thường, bỏ dấu câu; rồi gộp các nguyên âm hay bị giảm
 * (о → а; е, я, э → и) ở cả hai phía, vì máy viết lại theo chính tả còn người nói đúng thì đọc giảm
 * (мы́ло có thể bị chép thành «мыла»).
 */
export interface HeardWord {
  text: string;
  /** Xác suất thấp nhất trong các token của từ (0–1). */
  prob: number;
}

export type WordMark = 'ok' | 'unclear';

export interface SpeechHint {
  /** Chữ máy nghe được (đã nối lại). */
  heard: string;
  /** Từng từ của câu mẫu, giữ nguyên cách viết (có trọng âm). */
  words: { text: string; mark: WordMark }[];
  /** match: mọi từ khớp; partial: khớp một phần; unsure: máy chưa nghe rõ. */
  verdict: 'match' | 'partial' | 'unsure';
}

/** Dưới mức này coi như máy không chắc về từ vừa nghe. */
export const LOW_PROB = 0.5;

export function plain(s: string): string {
  return s
    .normalize('NFD')
    .replace(/\u0301/g, '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[^а-я0-9\s-]/g, ' ')
    .replace(/-/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Dạng để so: gộp nguyên âm hay bị giảm. */
export function fold(word: string): string {
  return plain(word).replace(/о/g, 'а').replace(/[еяэ]/g, 'и');
}

function lev(a: string, b: string): number {
  const d = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = d[0]!;
    d[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cur = d[j]!;
      d[j] = Math.min(d[j]! + 1, d[j - 1]! + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
  }
  return d[b.length]!;
}

/** Tách câu mẫu thành từ (giữ cách viết gốc để hiển thị). */
export function targetWords(target: string): string[] {
  return target
    .replace(/[—–]/g, ' ')
    .split(/\s+/)
    .map((w) => w.replace(/^[^\p{L}\d]+|[^\p{L}\d\u0301]+$/gu, ''))
    .filter((w) => plain(w).length > 0);
}

/**
 * Căn từ câu mẫu với từ máy nghe được (quy hoạch động, chi phí thay thế = khoảng cách chữ
 * tương đối). Một từ mẫu là «ok» khi khớp đúng sau khi gộp và máy đủ chắc.
 */
export function compareSpeech(target: string, heard: HeardWord[]): SpeechHint {
  const tw = targetWords(target);
  // Từ có gạch nối («что-то») được so như một chuỗi liền.
  const tf = tw.map((w) => fold(w).replace(/ /g, ''));
  const hw = heard.filter((h) => plain(h.text));
  const hf = hw.map((h) => fold(h.text));
  const n = tf.length;
  const m = hf.length;
  const cost = (i: number, j: number) => {
    const a = tf[i]!;
    const b = hf[j]!;
    return lev(a, b) / Math.max(a.length, b.length, 1);
  };
  const D: number[][] = Array.from({ length: n + 1 }, () => Array<number>(m + 1).fill(0));
  for (let i = 1; i <= n; i++) D[i]![0] = i;
  for (let j = 1; j <= m; j++) D[0]![j] = j;
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++)
      D[i]![j] = Math.min(
        D[i - 1]![j]! + 1,
        D[i]![j - 1]! + 1,
        D[i - 1]![j - 1]! + cost(i - 1, j - 1),
      );
  const marks: WordMark[] = Array<WordMark>(n).fill('unclear');
  let i = n;
  let j = m;
  while (i > 0 && j > 0) {
    if (D[i]![j]! === D[i - 1]![j - 1]! + cost(i - 1, j - 1)) {
      if (tf[i - 1] === hf[j - 1] && hw[j - 1]!.prob >= LOW_PROB) marks[i - 1] = 'ok';
      i--;
      j--;
    } else if (D[i]![j]! === D[i - 1]![j]! + 1) i--;
    else j--;
  }
  const ok = marks.filter((x) => x === 'ok').length;
  const verdict = m === 0 || ok === 0 ? 'unsure' : ok === n ? 'match' : 'partial';
  return {
    heard: hw.map((h) => h.text).join(' '),
    words: tw.map((text, k) => ({ text, mark: marks[k]! })),
    verdict,
  };
}
