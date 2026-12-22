/**
 * Mô hình dữ liệu cho lộ trình học cá nhân hoá (CLAUDE.md mục 15).
 *
 * Giai đoạn 1 (mục 15.7): chỉ thiết kế mô hình dữ liệu và interface — chưa có giao diện
 * và chưa cài thuật toán. Mọi kiểu ở đây là dữ liệu thuần (JSON được), lưu trong
 * IndexedDB qua ProgressStore và nằm trong file sao lưu.
 *
 * Quy ước: ngày lịch dạng "YYYY-MM-DD" (giờ địa phương), thời điểm dạng epoch ms.
 */
import type { Level, LevelHours } from '../../../content/schema';
import type { UnitPart } from '../storage/types';

/** Ngày lịch "YYYY-MM-DD". */
export type DateKey = string;

/* ------------------------------------------------------------------ */
/* 15.1 Onboarding và xếp lớp                                          */
/* ------------------------------------------------------------------ */

export type LearningPurpose = 'study-abroad' | 'torfl' | 'travel' | 'work' | 'hobby';

export type SelfAssessment =
  /** "Tôi chưa biết chữ Kirin" → bỏ qua test, xếp thẳng A0. */
  'no-cyrillic' | 'can-read' | 'some' | 'long';

/** Kỹ năng được đo trong bài test xếp lớp. */
export type PlacementSkill = 'vocab' | 'grammar' | 'listening' | 'reading';

/** Kỹ năng dùng để phân bổ luyện tập trong lộ trình. */
export type PlanSkill = PlacementSkill | 'speaking' | 'writing';

export interface PlacementAnswer {
  questionId: string;
  level: Level;
  skill: PlacementSkill;
  correct: boolean;
  /** Thời gian trả lời (giây). */
  seconds: number;
}

export interface SkillEstimate {
  level: Level;
  /** Độ tin cậy 0–1 (ví dụ từ sai số của ước lượng thích ứng). */
  confidence: number;
  answered: number;
}

export interface PlacementResult {
  id: string;
  takenAt: number;
  durationSec: number;
  /** Người học bỏ qua test và tự chọn cấp. */
  skipped: boolean;
  overall: SkillEstimate;
  perSkill: Partial<Record<PlacementSkill, SkillEstimate>>;
  answers: PlacementAnswer[];
  /**
   * Cấp đo được cao hơn cấp cao nhất đang có nội dung: `overall.level` đã được hạ về cấp đó,
   * còn `measured` giữ cấp đo được để giải thích cho người học. Không có = không bị hạ.
   */
  capped?: { measured: Level; maxContent: Level };
}

export interface LearnerProfile {
  purposes: LearningPurpose[];
  selfAssessment: SelfAssessment;
  /** Lần xếp lớp gần nhất (các lần trước nằm trong lịch sử). */
  placement: PlacementResult | null;
  createdAt: number;
  updatedAt: number;
}

/* ------------------------------------------------------------------ */
/* 15.2 Mục tiêu                                                       */
/* ------------------------------------------------------------------ */

/** Các kỳ thi ТРКИ và cấp CEFR tương ứng. */
export type TorflExam = 'tea' | 'tba' | 'torfl-1' | 'torfl-2' | 'torfl-3' | 'torfl-4';

export const EXAM_LEVEL: Record<TorflExam, Level> = {
  tea: 'a1',
  tba: 'a2',
  'torfl-1': 'b1',
  'torfl-2': 'b2',
  'torfl-3': 'c1',
  'torfl-4': 'c2',
};

export type GoalTarget =
  | { kind: 'level'; level: Level }
  | { kind: 'exam'; exam: TorflExam; /** Ngày thi (nếu biết). */ examDate?: DateKey };

export type Deadline =
  { kind: 'months'; months: 1 | 2 | 3 | 4 | 5 | 6 | 12 } | { kind: 'date'; date: DateKey };

export type MinutesPerDay = 15 | 30 | 45 | 60 | 90;

export interface TimeBudget {
  /** 1–7 ngày mỗi tuần. */
  daysPerWeek: number;
  minutesPerDay: MinutesPerDay;
  /** Các thứ cố định muốn học (0 = Chủ nhật … 6 = thứ Bảy); trống = linh hoạt. */
  weekdays: number[];
}

export type SkillPriority = 'speaking-listening' | 'reading-writing' | 'balanced' | 'exam';

export interface Goal {
  id: string;
  /** Cấp xuất phát (lấy từ kết quả test, người học sửa được). */
  fromLevel: Level;
  target: GoalTarget;
  deadline: Deadline;
  budget: TimeBudget;
  priority: SkillPriority;
  createdAt: number;
}

/* ------------------------------------------------------------------ */
/* 15.3 Kiểm tra tính khả thi                                          */
/* ------------------------------------------------------------------ */

/**
 * Nội dung `content/config/level-hours.json` (schema ở content/schema, nguồn ở docs/CURRICULUM.md).
 * Số giờ để đi TỪ cấp liền trước ĐẾN hết cấp này — là ƯỚC TÍNH, giao diện phải nói rõ.
 */
export type LevelHoursConfig = LevelHours;

export type FeasibilityOption =
  | { kind: 'extend-deadline'; deadline: DateKey; weeks: number }
  | { kind: 'increase-minutes'; minutesPerDay: MinutesPerDay; daysPerWeek: number }
  | { kind: 'lower-target'; level: Level };

export interface FeasibilityReport {
  feasible: boolean;
  /** Giờ cần để đi từ cấp hiện tại tới mục tiêu (đã trừ phần đã học). */
  hoursNeeded: number;
  /** Giờ có = phút/ngày × ngày/tuần × số tuần (đã trừ các đợt tạm nghỉ). */
  hoursAvailable: number;
  weeks: number;
  /** Các cấp trong khoảng mục tiêu mà web chưa có đủ nội dung. */
  levelsMissingContent: Level[];
  /** Khi không khả thi: luôn có đủ 3 phương án (gia hạn, tăng phút, hạ mục tiêu) nếu tồn tại. */
  options: FeasibilityOption[];
  /** Giải thích bằng tiếng Việt, nói thẳng (không hứa hão). */
  message: string;
}

/* ------------------------------------------------------------------ */
/* 15.4 Lộ trình                                                       */
/* ------------------------------------------------------------------ */

export type SessionBlockKind =
  'review' | 'new-unit' | 'skill' | 'game' | 'checkpoint' | 'mock-exam';

export interface SessionBlock {
  kind: SessionBlockKind;
  minutes: number;
  /** Unit + phần (với new-unit), id trò chơi, id bài kiểm tra… */
  ref?: { unitId?: string; part?: UnitPart; gameId?: string; testId?: string };
  skill?: PlanSkill;
}

export interface DailySession {
  date: DateKey;
  /** Tổng phút dự kiến — khớp quỹ thời gian đã chọn. */
  minutes: number;
  /** Thứ tự: ôn tập đến hạn → bài mới → kỹ năng ưu tiên → trò chơi củng cố. */
  blocks: SessionBlock[];
}

export interface PlanWeek {
  index: number;
  start: DateKey;
  end: DateKey;
  /** Cấp chính của tuần (cấp của phần việc chiếm nhiều phút nhất). */
  level: Level;
  /** Unit cần học trong tuần. */
  units: string[];
  /** Tuần có phần việc thuộc Unit chưa được soạn («Nội dung cấp này đang được bổ sung»). */
  contentMissing: boolean;
  /** Số từ mới mục tiêu (cộng dồn trong tuần). */
  vocabTarget: number;
  plannedMinutes: number;
  /** Tỉ lệ thời gian theo kỹ năng (tổng = 1), điều chỉnh theo điểm kiểm tra tuần trước. */
  skillWeights: Record<PlanSkill, number>;
  /** Bài kiểm tra ngắn cuối tuần. */
  checkpoint: { id: string; date: DateKey };
  /** Phần dồn từ tuần trước (không quá 25% khối lượng tuần). */
  carriedOver: { units: string[]; minutes: number };
  /** Nằm trong đợt tạm nghỉ. */
  paused: boolean;
}

export type MilestoneKind = 'level-reached' | 'mock-exam' | 'exam' | 'goal';

export interface Milestone {
  kind: MilestoneKind;
  level: Level | null;
  date: DateKey;
  label: string;
}

export interface Pause {
  from: DateKey;
  to: DateKey;
  reason: 'travel' | 'exams' | 'other';
}

export interface Plan {
  id: string;
  goalId: string;
  /** Tăng mỗi lần sinh lại/điều chỉnh. */
  revision: number;
  createdAt: number;
  start: DateKey;
  end: DateKey;
  weeks: PlanWeek[];
  milestones: Milestone[];
  pauses: Pause[];
}

/* ------------------------------------------------------------------ */
/* Ước lượng thời gian từ dữ liệu thật                                 */
/* ------------------------------------------------------------------ */

export interface RunningAverage {
  /** Trung bình (giây). */
  avgSec: number;
  samples: number;
}

export interface TimeEstimates {
  unitPart: Partial<Record<UnitPart, RunningAverage>>;
  reviewCard: RunningAverage;
  exercise: RunningAverage;
  game: RunningAverage;
}

/* ------------------------------------------------------------------ */
/* 15.5 Lịch sử và tự điều chỉnh                                       */
/* ------------------------------------------------------------------ */

export interface WeekActual {
  weekIndex: number;
  completedUnits: string[];
  minutes: number;
  newWords: number;
  /** Điểm kiểm tra cuối tuần theo kỹ năng (0–100). */
  checkpointScores: Partial<Record<PlanSkill, number>>;
}

export type Pace = 'behind' | 'on-track' | 'ahead';

export interface WeekReview {
  weekIndex: number;
  reviewedAt: number;
  plannedUnits: string[];
  actual: WeekActual;
  pace: Pace;
  /** Kỹ năng yếu được tăng tỉ lệ ở tuần sau. */
  weakSkills: PlanSkill[];
}

export type PlanSuggestion =
  | { kind: 'shorten-deadline'; deadline: DateKey }
  | { kind: 'raise-target'; level: Level }
  | FeasibilityOption;

export type PlanEvent =
  | { at: number; kind: 'profile-updated' }
  | { at: number; kind: 'placement-taken'; result: PlacementResult }
  | { at: number; kind: 'goal-set'; goal: Goal }
  | {
      at: number;
      kind: 'plan-generated';
      planId: string;
      revision: number;
      reason: 'new-goal' | 'goal-changed' | 'budget-changed' | 'manual';
    }
  | { at: number; kind: 'week-reviewed'; review: WeekReview; suggestions: PlanSuggestion[] }
  | { at: number; kind: 'adjusted'; planId: string; revision: number; carriedMinutes: number }
  | { at: number; kind: 'paused'; pause: Pause }
  | { at: number; kind: 'resumed'; date: DateKey };

/** Toàn bộ trạng thái planner được lưu (một bản ghi). */
export interface PlannerState {
  /** Phiên bản lược đồ của PlannerState, để migration sau này. */
  schemaVersion: 1;
  profile: LearnerProfile | null;
  goal: Goal | null;
  plan: Plan | null;
  estimates: TimeEstimates;
  history: PlanEvent[];
}

export const DEFAULT_ESTIMATES: TimeEstimates = {
  unitPart: {},
  reviewCard: { avgSec: 0, samples: 0 },
  exercise: { avgSec: 0, samples: 0 },
  game: { avgSec: 0, samples: 0 },
};

export function emptyPlannerState(): PlannerState {
  return {
    schemaVersion: 1,
    profile: null,
    goal: null,
    plan: null,
    estimates: structuredClone(DEFAULT_ESTIMATES),
    history: [],
  };
}
