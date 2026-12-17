/**
 * Interface của planner — module thuần, không phụ thuộc giao diện hay IndexedDB
 * (CLAUDE.md mục 15.6). Mọi hàm nhận dữ liệu vào và trả dữ liệu ra; việc lưu do
 * ProgressStore.savePlannerState đảm nhiệm.
 *
 * Bản cài đặt: engine.ts (Planner) và placement.ts (PlacementEngine). Thiết kế: docs/PLANNER.md.
 */
import type { CatalogLevel, Level } from '../../../content/schema';
import type {
  DailySession,
  DateKey,
  FeasibilityReport,
  Goal,
  LevelHoursConfig,
  Pause,
  Plan,
  PlanSuggestion,
  PlacementAnswer,
  PlacementResult,
  PlacementSkill,
  TimeEstimates,
  WeekActual,
  WeekReview,
} from './types';

/** Những gì planner cần biết về thế giới bên ngoài. */
export interface PlannerContext {
  /** Hôm nay (giờ địa phương). */
  today: DateKey;
  levelHours: LevelHoursConfig;
  /** Danh mục nội dung hiện có — để biết cấp nào đã có Unit. */
  catalog: CatalogLevel[];
  /** Unit đã hoàn thành (đạt bài kiểm tra cuối Unit). */
  completedUnits: string[];
  estimates: TimeEstimates;
  /** Các đợt tạm nghỉ đã đặt (không tính vào quỹ thời gian). */
  pauses?: Pause[];
  /** Unit đang học dở: tỉ lệ đã xong 0–1 (ví dụ số phần đã xong / 11). */
  partialUnits?: Record<string, number>;
}

/** Dữ liệu để ghép buổi học của một ngày. */
export interface SessionContext extends PlannerContext {
  /** Số thẻ FSRS đến hạn hôm nay. */
  dueCards: number;
  /** Số câu sai chưa luyện lại. */
  openMistakes: number;
  /** Unit đang học dở và phần tiếp theo. */
  current: { unitId: string; nextPart: string } | null;
  /** Phút đã học hôm nay (để không vượt quỹ thời gian). */
  minutesDoneToday: number;
}

export interface WeekReviewOutcome {
  review: WeekReview;
  /** Lộ trình đã được điều chỉnh (revision tăng). */
  plan: Plan;
  /** Gợi ý cho người học: gia hạn / tăng phút / hạ mục tiêu, hoặc rút ngắn / nâng mục tiêu. */
  suggestions: PlanSuggestion[];
  /** Số phút đã dồn sang các tuần sau. */
  carriedMinutes: number;
  /** Số phút không dồn được (đã chạm giới hạn 25% mỗi tuần) — khi > 0 sẽ có phương án điều chỉnh. */
  uncarriedMinutes: number;
}

export interface Planner {
  /** 15.3: so giờ cần với giờ có; khi không đủ trả về 3 phương án. Không bao giờ ném lỗi. */
  checkFeasibility(goal: Goal, ctx: PlannerContext): FeasibilityReport;

  /**
   * 15.4: sinh lộ trình theo tuần. Ném PlannerError nếu mục tiêu không khả thi —
   * không bao giờ tạo lộ trình mà toán học cho thấy không thể hoàn thành.
   * Với cấp chưa có nội dung, chỉ lập lộ trình cho phần đã có (FeasibilityReport báo rõ).
   */
  generatePlan(goal: Goal, ctx: PlannerContext): Plan;

  /**
   * 15.4: ghép buổi học vừa khít số phút đã chọn, theo thứ tự
   * ôn tập đến hạn → bài mới → kỹ năng ưu tiên → trò chơi. Ôn tập đến hạn luôn trước bài mới.
   */
  buildDailySession(plan: Plan, goal: Goal, date: DateKey, ctx: SessionContext): DailySession;

  /**
   * 15.5: so sánh tuần vừa qua với kế hoạch; dồn phần thiếu (≤ 25% mỗi tuần),
   * tăng tỉ lệ kỹ năng yếu, đề xuất phương án khi chậm/nhanh.
   */
  reviewWeek(plan: Plan, goal: Goal, actual: WeekActual, ctx: PlannerContext): WeekReviewOutcome;

  /** 15.5: tạm nghỉ — dời toàn bộ phần còn lại của lộ trình. */
  pause(plan: Plan, pause: Pause, ctx: PlannerContext): Plan;

  /** 15.5: đổi mục tiêu / thời hạn / quỹ thời gian → sinh lại, giữ tiến độ đã học. */
  regenerate(plan: Plan, goal: Goal, ctx: PlannerContext): Plan;
}

/* ------------------------------------------------------------------ */
/* Bài test xếp lớp thích ứng (15.1)                                   */
/* ------------------------------------------------------------------ */

export interface PlacementQuestionRef {
  id: string;
  level: Level;
  skill: PlacementSkill;
}

export interface PlacementSession {
  startedAt: number;
  /** Giới hạn thời gian (mặc định 10 phút). */
  timeLimitSec: number;
  answers: PlacementAnswer[];
  /** Câu đã hỏi (không lặp lại). */
  asked: string[];
}

export interface PlacementEngine {
  /** Chọn câu tiếp theo khó hơn/dễ hơn tuỳ câu trước; null khi đủ chắc chắn hoặc hết giờ. */
  nextQuestion(
    session: PlacementSession,
    bank: PlacementQuestionRef[],
    now: number,
  ): PlacementQuestionRef | null;
  /** Ước lượng cấp từng kỹ năng + cấp chung, kèm độ tin cậy. */
  estimate(session: PlacementSession, now: number): PlacementResult;
  /** Giải thích dễ hiểu, ví dụ "Bạn đọc tốt ở mức A2 nhưng nghe mới ở A1". */
  explain(result: PlacementResult): string;
}

export class PlannerError extends Error {
  constructor(
    message: string,
    readonly report?: FeasibilityReport,
  ) {
    super(message);
    this.name = 'PlannerError';
  }
}
