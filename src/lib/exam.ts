/**
 * Kết quả bài thi thử cuối cấp (định dạng ТРКИ, 5 phần). Lưu trong meta của ProgressStore
 * nên nằm trong file sao lưu. Logic thuần để dễ kiểm thử.
 */
import { EXAM_SECTIONS } from '../../content/schema/constants';
import type { ExamSectionId, Level } from '../../content/schema';

export interface ExamSectionResult {
  /** Điểm lần làm gần nhất (0–100). */
  last: number;
  /** Điểm cao nhất (0–100). */
  best: number;
  at: number;
}

export type ExamResult = Partial<Record<ExamSectionId, ExamSectionResult>>;

export const examKey = (level: Level) => `exam:${level}`;

/** Ghi điểm mới của một phần, giữ điểm cao nhất. */
export function recordSection(
  prev: ExamResult | undefined,
  id: ExamSectionId,
  percent: number,
  now = Date.now(),
): ExamResult {
  const old = prev?.[id];
  const p = Math.max(0, Math.min(100, Math.round(percent)));
  return { ...prev, [id]: { last: p, best: Math.max(p, old?.best ?? 0), at: now } };
}

export interface ExamSummary {
  done: number;
  passed: number;
  /** Đạt mọi phần (mỗi phần ≥ ngưỡng). */
  passedAll: boolean;
  /** Phần đã làm nhưng chưa đạt. */
  weak: ExamSectionId[];
}

export function summarize(r: ExamResult | undefined, passPercent: number): ExamSummary {
  let done = 0;
  let passed = 0;
  const weak: ExamSectionId[] = [];
  for (const id of EXAM_SECTIONS) {
    const x = r?.[id];
    if (!x) continue;
    done++;
    if (x.best >= passPercent) passed++;
    else weak.push(id);
  }
  return { done, passed, passedAll: passed === EXAM_SECTIONS.length, weak };
}

/** Điểm tự chấm: tỉ lệ tiêu chí đã đạt trên mọi nhiệm vụ. */
export function selfScore(checks: boolean[][]): number {
  const all = checks.flat();
  if (!all.length) return 0;
  return Math.round((all.filter(Boolean).length / all.length) * 100);
}

/** Đã làm đủ cả 5 phần của bài thi thử (huy hiệu «bài thi thử đầu tiên»). */
export function examComplete(r: ExamResult | undefined): boolean {
  return !!r && EXAM_SECTIONS.every((s) => r[s]);
}
