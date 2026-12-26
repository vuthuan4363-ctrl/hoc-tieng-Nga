/**
 * Mô hình dữ liệu tiến độ học và interface ProgressStore.
 *
 * Mọi tính năng chỉ làm việc với interface `ProgressStore`, không gọi IndexedDB trực tiếp.
 * Nhờ vậy sau này có thể thêm một store đồng bộ đám mây mà không phải sửa tính năng.
 * Ngày giờ lưu dạng số mili-giây (epoch) để sao lưu JSON không mất kiểu.
 */
import type { Level } from '../../../content/schema';
import type { PlannerState } from '../planner/types';

export type ThemeChoice = 'system' | 'light' | 'dark';

export interface Settings {
  theme: ThemeChoice;
  /** Tên hiển thị trong lời chào (tuỳ chọn, chỉ lưu trên máy). */
  displayName: string;
  /** Chế độ font dễ đọc: chữ lớn hơn, giãn dòng và giãn chữ. */
  readableFont: boolean;
  /** Hệ số cỡ chữ: 1, 1.15, 1.3. */
  fontScale: number;
  /** Mục tiêu học mỗi ngày (phút). */
  dailyGoalMin: 10 | 20 | 30 | 60;
  /** Gõ chuyển tự Latin → Kirin trong các ô trả lời tiếng Nga. */
  translit: boolean;
  /** Hiện bản dịch tiếng Việt mặc định trong hội thoại. */
  showTranslation: boolean;
  /** Cách ôn thẻ: tự đánh giá hoặc gõ đáp án. */
  reviewMode: 'self' | 'type';
  /** Số thẻ mới tối đa mỗi ngày. */
  newPerDay: number;
  /** Chuyển động và hiệu ứng: theo hệ thống, luôn giảm, hoặc luôn bật. */
  motion: MotionChoice;
  /** Âm ngắn khi trả lời đúng / sai trong bài tập. */
  feedbackSound: boolean;
  /** Rung nhẹ khi trả lời (chỉ máy hỗ trợ). */
  haptics: boolean;
  /** Chạm vào chữ hoặc từ tiếng Nga trong bài tập thì phát âm. */
  tapToHear: boolean;
  /**
   * Bàn phím chữ Nga trên màn hình: tự động (hiện khi máy chưa có bàn phím Nga), luôn hiện khi gõ,
   * hoặc chỉ mở khi bấm nút.
   */
  ruKeyboard: RuKeyboardMode;
  /** App đã nhận ra máy có bàn phím tiếng Nga (người học gõ chữ Kirin bằng bàn phím của máy). */
  ruLayoutDetected: boolean;
  /**
   * Chấm phát âm thử nghiệm ở phần Nói: máy nghe bản ghi âm (ngay trên máy) rồi gợi ý từ nào nghe
   * chưa rõ. Chỉ bật được sau khi tải mô hình; không tính vào điểm.
   */
  asr: boolean;
}

export type RuKeyboardMode = 'auto' | 'always' | 'button';

export type MotionChoice = 'system' | 'reduce' | 'full';

export const DEFAULT_SETTINGS: Settings = {
  theme: 'system',
  displayName: '',
  readableFont: false,
  fontScale: 1,
  dailyGoalMin: 20,
  translit: false,
  showTranslation: false,
  reviewMode: 'self',
  newPerDay: 15,
  motion: 'system',
  feedbackSound: true,
  haptics: true,
  tapToHear: true,
  ruKeyboard: 'auto',
  ruLayoutDetected: false,
  asr: false,
};

export type UnitPart =
  | 'goals'
  | 'vocab'
  | 'dialogue'
  | 'grammar'
  | 'pronunciation'
  | 'practice'
  | 'listening'
  | 'speaking'
  | 'writing'
  | 'culture'
  | 'summary';

export const UNIT_PARTS: readonly UnitPart[] = [
  'goals',
  'vocab',
  'dialogue',
  'grammar',
  'pronunciation',
  'practice',
  'listening',
  'speaking',
  'writing',
  'culture',
  'summary',
];

export interface UnitProgress {
  unitId: string;
  level: Level;
  /** Các phần đã hoàn thành. */
  done: UnitPart[];
  /** Điểm luyện tập tốt nhất (0–100). */
  practiceBest: number | null;
  /** Điểm kiểm tra cuối Unit tốt nhất (0–100). */
  testBest: number | null;
  /** Đã đạt ngưỡng (≥ passPercent) → mở Unit tiếp theo. */
  passed: boolean;
  /** Đạt nhờ bài test vượt cấp (bỏ qua phần học). */
  skippedByTest: boolean;
  /** Lúc đạt lần đầu (epoch ms). Dữ liệu cũ không có: báo cáo tuần dùng updatedAt thay thế. */
  passedAt?: number;
  startedAt: number;
  updatedAt: number;
}

export type CardKind = 'word' | 'grammar' | 'exercise';

/** Trạng thái FSRS lưu trữ (ngày dạng epoch ms). */
export interface FsrsState {
  due: number;
  stability: number;
  difficulty: number;
  elapsed_days: number;
  scheduled_days: number;
  learning_steps: number;
  reps: number;
  lapses: number;
  /** 0 New, 1 Learning, 2 Review, 3 Relearning. */
  state: 0 | 1 | 2 | 3;
  last_review: number | null;
}

export interface StoredCard {
  /** Ví dụ: "w:student:ru-vi", "w:student:vi-ru", "g:a1-01.g.pronouns", "x:a1-01.p05". */
  id: string;
  kind: CardKind;
  /** id mục từ điển / điểm ngữ pháp / bài tập. */
  ref: string;
  direction?: 'ru-vi' | 'vi-ru';
  /** Unit nơi thẻ được tạo. */
  unitId: string | null;
  fsrs: FsrsState;
  createdAt: number;
  suspended: boolean;
}

export interface Mistake {
  /** id bài tập (+ chỉ số câu con nếu có). */
  id: string;
  exerciseId: string;
  unitId: string | null;
  /** Nơi tìm lại bài tập: "unit" (trong Unit) hoặc "demo". */
  source: 'unit' | 'demo';
  grammarPoint: string | null;
  lastAnswer: string;
  expected: string;
  explanation: string;
  count: number;
  firstAt: number;
  lastAt: number;
  /** Đã luyện lại đúng sau lần sai gần nhất. */
  fixed: boolean;
}

/** Kỹ năng dùng cho báo cáo tuần (suy từ dạng bài tập, xem src/lib/report.ts). */
export type ReportSkill =
  'vocabulary' | 'grammar' | 'pronunciation' | 'listening' | 'reading' | 'writing';

export interface DayActivity {
  /** YYYY-MM-DD theo giờ địa phương. */
  day: string;
  seconds: number;
  xp: number;
  exercises: number;
  reviews: number;
  newWords: number;
  /**
   * Điểm bài tập theo kỹ năng trong ngày: [tổng điểm 0–1 cộng dồn, số câu].
   * Tuỳ chọn: dữ liệu ghi trước bản có báo cáo tuần không có trường này.
   */
  skills?: Partial<Record<ReportSkill, [number, number]>>;
  /** Số câu bài tập làm đúng hoàn toàn (nhiệm vụ hằng ngày). Tuỳ chọn: dữ liệu cũ không có. */
  correct?: number;
  /** Số phần Unit học xong lần đầu trong ngày. */
  parts?: number;
  /** Số lượt chơi trò chơi. */
  games?: number;
  /**
   * 2 = bản ghi có đủ bộ đếm hoạt động (exercises, reviews, parts, games), ghi từ bản sửa cách tính
   * ngày học. Không có = bản ghi cũ: XP khi đó chỉ đến từ việc học thật.
   */
  v?: 2;
}

/** Ghi chú của người duyệt nội dung (trang #/admin/review). */
export interface ReviewDecision {
  /** id đơn vị nội dung, ví dụ "a1-01", "a1-01.vocab.student", "a1-01.p05". */
  id: string;
  file: string;
  status: 'approved' | 'needs-fix';
  reviewer: string;
  note: string;
  at: number;
}

export interface BackupData {
  settings: Settings;
  meta: Record<string, unknown>;
  units: UnitProgress[];
  cards: StoredCard[];
  mistakes: Mistake[];
  activity: DayActivity[];
  reviews: ReviewDecision[];
  /** Lộ trình cá nhân hoá: hồ sơ, mục tiêu, lộ trình, lịch sử (mục 15). */
  planner: PlannerState;
}

export interface ProgressStore {
  getSettings(): Promise<Settings>;
  saveSettings(s: Settings): Promise<void>;

  getMeta<T>(key: string): Promise<T | undefined>;
  setMeta(key: string, value: unknown): Promise<void>;

  getUnit(unitId: string): Promise<UnitProgress | undefined>;
  putUnit(u: UnitProgress): Promise<void>;
  listUnits(): Promise<UnitProgress[]>;

  getCard(id: string): Promise<StoredCard | undefined>;
  putCard(c: StoredCard): Promise<void>;
  putCards(cs: StoredCard[]): Promise<void>;
  listCards(): Promise<StoredCard[]>;
  /** Thẻ đến hạn trước hoặc đúng thời điểm `now`, sắp theo hạn. */
  listDueCards(now: number): Promise<StoredCard[]>;

  getMistake(id: string): Promise<Mistake | undefined>;
  putMistake(m: Mistake): Promise<void>;
  deleteMistake(id: string): Promise<void>;
  listMistakes(): Promise<Mistake[]>;

  getActivity(day: string): Promise<DayActivity | undefined>;
  putActivity(a: DayActivity): Promise<void>;
  listActivity(): Promise<DayActivity[]>;

  getPlannerState(): Promise<PlannerState>;
  savePlannerState(s: PlannerState): Promise<void>;

  putReview(r: ReviewDecision): Promise<void>;
  listReviews(): Promise<ReviewDecision[]>;
  deleteReview(id: string): Promise<void>;

  exportAll(): Promise<BackupData>;
  /** Thay toàn bộ dữ liệu hiện tại bằng dữ liệu sao lưu. */
  replaceAll(data: BackupData): Promise<void>;
  clearAll(): Promise<void>;
}
