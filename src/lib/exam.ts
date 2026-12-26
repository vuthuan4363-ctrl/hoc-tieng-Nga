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

/* ------------------------------------------------------------------ */
/* Chế độ «thi như thật» (PLAN-A2 mục 6): làm lần lượt 5 phần, có đồng hồ ẩn được, không hiện đáp án
 * cho tới khi nộp phần, không gắn với XP hay chuỗi ngày. Lịch sử các lần thi nằm trong meta
 * `examHistory:<cấp>` nên đi theo file sao lưu (trường tuỳ chọn, không đổi BACKUP_VERSION). */

export interface AttemptSection {
  percent: number;
  /** Thời gian đã dùng (giây). */
  seconds: number;
}

export interface ExamAttempt {
  /** Lúc nộp phần cuối (ms). */
  at: number;
  /** Ngưỡng đạt lúc thi (đề có thể đổi ngưỡng sau này). */
  passPercent: number;
  sections: Partial<Record<ExamSectionId, AttemptSection>>;
}

export const examHistoryKey = (level: Level) => `examHistory:${level}`;
/** Giữ tối đa bấy nhiêu lần thi gần nhất. */
export const HISTORY_MAX = 20;

/** Thêm một lần thi vào đầu lịch sử (mới nhất trước), cắt bớt lần cũ. */
export function addAttempt(
  history: ExamAttempt[] | undefined,
  a: ExamAttempt,
  max = HISTORY_MAX,
): ExamAttempt[] {
  return [a, ...(history ?? [])].slice(0, max);
}

export interface AttemptSummary {
  passed: number;
  total: number;
  passedAll: boolean;
  /** Tổng thời gian (giây). */
  seconds: number;
}

export function summarizeAttempt(a: ExamAttempt): AttemptSummary {
  let passed = 0;
  let total = 0;
  let seconds = 0;
  for (const id of EXAM_SECTIONS) {
    const s = a.sections[id];
    if (!s) continue;
    total++;
    seconds += s.seconds;
    if (s.percent >= a.passPercent) passed++;
  }
  return { passed, total, passedAll: passed === EXAM_SECTIONS.length, seconds };
}

/** «12:05» cho đồng hồ; quá một giờ thì «1:02:05». Số âm tính là 0. */
export function formatClock(totalSeconds: number): string {
  const t = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = t % 60;
  const mm = h ? String(m).padStart(2, '0') : String(m);
  return `${h ? `${h}:` : ''}${mm}:${String(s).padStart(2, '0')}`;
}

/** «12 phút», «1 phút 05 giây» — để đọc (trình đọc màn hình, trang kết quả). */
export function spokenDuration(totalSeconds: number): string {
  const t = Math.max(0, Math.round(totalSeconds));
  const m = Math.floor(t / 60);
  const s = t % 60;
  if (!m) return `${s} giây`;
  return s ? `${m} phút ${String(s).padStart(2, '0')} giây` : `${m} phút`;
}

export interface MistakeItem<E> {
  exercise: E;
  section: ExamSectionId;
}

export interface MistakeGroup<E> {
  /** id điểm ngữ pháp, hoặc `section:<phần>` khi câu không gắn điểm ngữ pháp. */
  key: string;
  grammarPoint: string | null;
  section: ExamSectionId;
  items: MistakeItem<E>[];
}

/**
 * Gom câu sai theo điểm ngữ pháp; câu không gắn điểm ngữ pháp (đọc, nghe…) gom theo phần.
 * Thứ tự: nhóm nhiều câu sai trước, cùng số câu thì theo thứ tự xuất hiện trong đề.
 */
export function groupMistakes<E extends { grammarPoint?: string }>(
  items: MistakeItem<E>[],
): MistakeGroup<E>[] {
  const map = new Map<string, MistakeGroup<E> & { first: number }>();
  items.forEach((it, i) => {
    const gp = it.exercise.grammarPoint ?? null;
    const key = gp ?? `section:${it.section}`;
    let g = map.get(key);
    if (!g) {
      g = { key, grammarPoint: gp, section: it.section, items: [], first: i };
      map.set(key, g);
    }
    g.items.push(it);
  });
  return [...map.values()]
    .sort((a, b) => b.items.length - a.items.length || a.first - b.first)
    .map((g) => ({ key: g.key, grammarPoint: g.grammarPoint, section: g.section, items: g.items }));
}
