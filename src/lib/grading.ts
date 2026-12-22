/**
 * Chấm điểm câu trả lời dạng gõ chữ.
 *
 * - Một câu có thể có nhiều đáp án đúng.
 * - Bỏ qua trọng âm, hoa/thường, dấu câu; coi е = ё nhưng báo nếu thiếu ё.
 * - "Bẫy" (traps): các đáp án sai thường gặp kèm giải thích riêng.
 * - Phản hồi cụ thể: sai đuôi từ, thiếu từ, thừa từ, sai trật tự… chứ không chỉ "Sai".
 */
import { explainSpelling, explainWordOrder } from './explain';
import { levenshtein, normalizeAnswer } from './normalize';
import { stripStress } from './russian';

export type Verdict = 'correct' | 'almost' | 'wrong';

export type FeedbackKind =
  'yo' | 'typo' | 'trap' | 'ending' | 'missing' | 'extra' | 'order' | 'word' | 'empty' | 'other';

export interface Feedback {
  kind: FeedbackKind;
  message: string;
}

export interface TextGrade {
  verdict: Verdict;
  /** true nếu được tính điểm (correct hoặc almost). */
  correct: boolean;
  /** Đáp án chuẩn gần nhất (để hiển thị). */
  expected: string;
  feedback: Feedback[];
  /** Các từ (đã chuẩn hoá) trong câu trả lời bị coi là sai — để tô màu. */
  wrongWords: string[];
}

export interface Trap {
  answer: string;
  explain: string;
}

export interface GradeOptions {
  traps?: Trap[];
  /**
   * Cho phép lỗi chính tả nhẹ (1–2 ký tự) được tính là "gần đúng".
   * Bật cho dịch/chính tả câu dài; TẮT cho bài chia dạng (vì sai đuôi chỉ khác 1 chữ).
   */
  typoTolerance?: boolean;
}

function words(s: string): string[] {
  return s.split(' ').filter(Boolean);
}

function commonPrefix(a: string, b: string): number {
  const A = [...a];
  const B = [...b];
  let i = 0;
  while (i < A.length && i < B.length && A[i] === B[i]) i++;
  return i;
}

/** Nhận diện "đúng gốc, sai đuôi" giữa hai từ đã chuẩn hoá. */
export function endingDiff(
  given: string,
  expected: string,
): { given: string; expected: string } | null {
  if (given === expected) return null;
  const p = commonPrefix(given, expected);
  const gLen = [...given].length;
  const eLen = [...expected].length;
  // Gốc chung phải đủ dài (≥ 2 ký tự và ≥ một nửa từ), phần khác biệt ngắn (≤ 4 ký tự).
  if (p < 2 || p < Math.ceil(Math.min(gLen, eLen) / 2)) return null;
  if (gLen - p > 4 || eLen - p > 4) return null;
  return {
    given: [...given].slice(p).join('') || '∅',
    expected: [...expected].slice(p).join('') || '∅',
  };
}

function yoNote(input: string, answer: string): Feedback | null {
  const a = normalizeAnswer(answer, { keepYo: true });
  const i = normalizeAnswer(input, { keepYo: true });
  if (a === i || !a.includes('ё')) return null;
  // Cùng nhau sau khi gộp е/ё nhưng khác khi giữ ё → người học viết е thay ё.
  return {
    kind: 'yo',
    message: `Đúng! Lưu ý: chữ ё nên được viết đầy đủ — «${stripStress(answer)}».`,
  };
}

/** Căn chỉnh hai dãy từ theo LCS, trả về từ thiếu / thừa. */
function alignWords(given: string[], expected: string[]) {
  const n = given.length;
  const m = expected.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      dp[i]![j] =
        given[i] === expected[j]
          ? dp[i + 1]![j + 1]! + 1
          : Math.max(dp[i + 1]![j]!, dp[i]![j + 1]!);
  const extra: string[] = [];
  const missing: string[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (given[i] === expected[j]) {
      i++;
      j++;
    } else if (dp[i + 1]![j]! >= dp[i]![j + 1]!) extra.push(given[i++]!);
    else missing.push(expected[j++]!);
  }
  while (i < n) extra.push(given[i++]!);
  while (j < m) missing.push(expected[j++]!);
  return { extra, missing };
}

function sameMultiset(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const x = [...a].sort().join(' ');
  const y = [...b].sort().join(' ');
  return x === y;
}

function diagnose(input: string, expectedRaw: string): { feedback: Feedback[]; wrong: string[] } {
  const g = words(input);
  const e = words(normalizeAnswer(expectedRaw));
  const feedback: Feedback[] = [];
  const wrong: string[] = [];

  if (g.length === 1 && e.length === 1) {
    const d = endingDiff(g[0]!, e[0]!);
    if (d) {
      feedback.push({
        kind: 'ending',
        message: `Phần gốc từ đúng nhưng sai đuôi: bạn viết «-${d.given}», cần «-${d.expected}».`,
      });
    } else {
      const sp = explainSpelling(g[0]!, e[0]!);
      feedback.push(
        sp
          ? { kind: 'word', message: sp }
          : { kind: 'word', message: `Chưa đúng. Đáp án: «${stripStress(expectedRaw)}».` },
      );
    }
    wrong.push(g[0]!);
    return { feedback, wrong };
  }

  if (sameMultiset(g, e)) {
    feedback.push({
      kind: 'order',
      message: `Bạn dùng đúng các từ nhưng trật tự chưa đúng. ${explainWordOrder(g, e)}`,
    });
    return { feedback, wrong };
  }

  const { extra, missing } = alignWords(g, e);
  // Ghép cặp từ thừa/thiếu có cùng gốc → lỗi đuôi.
  const restExtra: string[] = [];
  const restMissing = [...missing];
  for (const x of extra) {
    const k = restMissing.findIndex((y) => endingDiff(x, y) !== null);
    if (k >= 0) {
      const y = restMissing.splice(k, 1)[0]!;
      const d = endingDiff(x, y)!;
      feedback.push({
        kind: 'ending',
        message: `«${x}»: sai đuôi — bạn viết «-${d.given}», cần «-${d.expected}» («${y}»).`,
      });
      wrong.push(x);
    } else {
      // Cùng một từ nhưng viết sai vài chữ (ы/и, ш/щ…).
      const k2 = restMissing.findIndex((y) => explainSpelling(x, y) !== null);
      if (k2 >= 0) {
        const y = restMissing.splice(k2, 1)[0]!;
        feedback.push({ kind: 'word', message: explainSpelling(x, y)! });
        wrong.push(x);
      } else restExtra.push(x);
    }
  }
  for (const x of restExtra) {
    feedback.push({ kind: 'extra', message: `Thừa hoặc sai từ «${x}».` });
    wrong.push(x);
  }
  if (restMissing.length)
    feedback.push({
      kind: 'missing',
      message: `Còn thiếu: «${restMissing.join(' ')}».`,
    });
  if (!feedback.length)
    feedback.push({ kind: 'other', message: `Chưa đúng. Đáp án: «${stripStress(expectedRaw)}».` });
  return { feedback, wrong };
}

export function gradeText(input: string, answers: string[], opts: GradeOptions = {}): TextGrade {
  if (!answers.length) throw new Error('gradeText: cần ít nhất một đáp án');
  const inN = normalizeAnswer(input);
  const first = answers[0]!;

  if (!inN) {
    return {
      verdict: 'wrong',
      correct: false,
      expected: first,
      feedback: [{ kind: 'empty', message: 'Bạn chưa nhập câu trả lời.' }],
      wrongWords: [],
    };
  }

  // 1. Khớp chính xác (sau chuẩn hoá) với một đáp án.
  for (const ans of answers) {
    if (normalizeAnswer(ans) === inN) {
      const note = yoNote(input, ans);
      return {
        verdict: 'correct',
        correct: true,
        expected: ans,
        feedback: note ? [note] : [],
        wrongWords: [],
      };
    }
  }

  // 2. Bẫy: lỗi thường gặp có giải thích riêng.
  for (const t of opts.traps ?? []) {
    if (normalizeAnswer(t.answer) === inN) {
      return {
        verdict: 'wrong',
        correct: false,
        expected: first,
        feedback: [{ kind: 'trap', message: t.explain }],
        wrongWords: words(inN),
      };
    }
  }

  // 3. Tìm đáp án gần nhất.
  let best = first;
  let bestDist = Infinity;
  for (const ans of answers) {
    const d = levenshtein(inN, normalizeAnswer(ans));
    if (d < bestDist) {
      bestDist = d;
      best = ans;
    }
  }

  // 4. Lỗi chính tả nhẹ (chỉ khi được phép).
  if (opts.typoTolerance) {
    const len = [...normalizeAnswer(best)].length;
    const allowed = len >= 25 ? 2 : len >= 8 ? 1 : 0;
    if (bestDist <= allowed) {
      // Không chấp nhận nếu chỗ sai là đuôi từ (lỗi ngữ pháp, không phải chính tả).
      const diag = diagnose(inN, best);
      if (!diag.feedback.some((f) => f.kind === 'ending')) {
        return {
          verdict: 'almost',
          correct: true,
          expected: best,
          feedback: [
            {
              kind: 'typo',
              message: `Gần đúng — có lỗi chính tả nhẹ. Viết chuẩn: «${stripStress(best)}».${typoDetail(inN, best)}`,
            },
          ],
          wrongWords: diag.wrong,
        };
      }
    }
  }

  const diag = diagnose(inN, best);
  return {
    verdict: 'wrong',
    correct: false,
    expected: best,
    feedback: diag.feedback,
    wrongWords: diag.wrong,
  };
}

/** Chỉ ra chữ viết sai trong lỗi chính tả nhẹ (so từng từ cùng vị trí). */
function typoDetail(input: string, expectedRaw: string): string {
  const g = words(input);
  const e = words(normalizeAnswer(expectedRaw));
  if (g.length !== e.length) return '';
  for (let i = 0; i < g.length; i++)
    if (g[i] !== e[i]) {
      const sp = explainSpelling(g[i]!, e[i]!);
      return sp ? ` ${sp}` : '';
    }
  return '';
}

/** Chấm trắc nghiệm nhiều đáp án: đúng khi chọn đúng toàn bộ và không chọn thừa. */
export function gradeChoices(selected: number[], correct: number[]): boolean {
  const s = new Set(selected);
  return s.size === correct.length && correct.every((c) => s.has(c));
}

/** Chấm sắp xếp: so sánh dãy chỉ số. */
export function gradeOrder(given: number[], expected: number[]): boolean {
  return given.length === expected.length && given.every((v, i) => v === expected[i]);
}
