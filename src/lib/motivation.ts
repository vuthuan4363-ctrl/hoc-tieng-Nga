/**
 * Động lực hằng ngày (UX2-4): 3 nhiệm vụ mỗi ngày, huy hiệu theo cột mốc, đổi XP lấy ngày đóng
 * băng dự trữ. Logic thuần, không phụ thuộc giao diện hay IndexedDB, để kiểm thử dễ.
 * Không có đồng hồ đếm ngược, không mất gì khi bỏ qua nhiệm vụ, không có bảng xếp hạng.
 */
import type { DayActivity } from './storage/types';
import type { StreakReserve } from './activity';

/* ───────────────────────────── Nhiệm vụ hằng ngày ───────────────────────────── */

export type QuestKind = 'review' | 'part' | 'correct' | 'game' | 'minutes' | 'words';

export interface Quest {
  kind: QuestKind;
  target: number;
  label: string;
}

/** Nhiệm vụ của một ngày, lưu trong meta để danh sách không đổi trong ngày. */
export interface QuestDay {
  day: string;
  quests: Quest[];
  /** Nhiệm vụ đã được cộng XP. */
  rewarded: QuestKind[];
}

/** Những gì người học đang có, lúc sinh nhiệm vụ. */
export interface QuestContext {
  /** Số thẻ đến hạn ôn. */
  due: number;
  /** Unit đang học (đã mở, chưa đạt), nếu có. */
  unit: { id: string; title: string; vocabDone: boolean } | null;
  /** Đã có đủ từ để chơi ít nhất một trò chơi. */
  gamesOpen: boolean;
  dailyGoalMin: number;
}

export const QUESTS_PER_DAY = 3;

/** Băm chuỗi đơn giản (FNV-1a), đủ để chọn nhiệm vụ theo ngày một cách xác định. */
function hash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Mọi nhiệm vụ làm được với nội dung đã mở (không có nhiệm vụ đòi nội dung chưa mở). */
export function eligibleQuests(ctx: QuestContext): Quest[] {
  const out: Quest[] = [];
  if (ctx.due > 0) {
    const n = Math.min(10, ctx.due);
    out.push({
      kind: 'review',
      target: n,
      label: n === ctx.due ? `Ôn hết ${n} thẻ đến hạn` : `Ôn ${n} thẻ đến hạn`,
    });
  }
  if (ctx.unit) {
    out.push({ kind: 'part', target: 1, label: `Học xong một phần mới của «${ctx.unit.title}»` });
    out.push({ kind: 'correct', target: 10, label: 'Làm đúng 10 câu bài tập' });
    if (!ctx.unit.vocabDone)
      out.push({
        kind: 'words',
        target: 1,
        label: `Thêm từ mới của «${ctx.unit.title}» vào ôn tập`,
      });
  }
  if (ctx.gamesOpen) out.push({ kind: 'game', target: 1, label: 'Chơi một trò chơi ôn từ đã học' });
  out.push({
    kind: 'minutes',
    target: ctx.dailyGoalMin,
    label: `Học đủ ${ctx.dailyGoalMin} phút (mục tiêu ngày)`,
  });
  return out;
}

/**
 * Chọn 3 nhiệm vụ cho một ngày: xác định theo ngày và theo những gì đang có.
 * Ôn thẻ đến hạn luôn được ưu tiên (CLAUDE.md mục 15.4), phần còn lại chọn theo ngày.
 */
export function generateQuests(day: string, ctx: QuestContext): Quest[] {
  const all = eligibleQuests(ctx);
  const first = all.filter((q) => q.kind === 'review');
  const rest = all
    .filter((q) => q.kind !== 'review')
    .map((q) => ({ q, k: hash(`${day}:${q.kind}`) }))
    .sort((a, b) => a.k - b.k)
    .map((x) => x.q);
  return [...first, ...rest].slice(0, QUESTS_PER_DAY);
}

/** Tiến độ của một nhiệm vụ trong ngày (0 … target). */
export function questProgress(q: Quest, a: DayActivity | undefined): number {
  if (!a) return 0;
  const v =
    q.kind === 'review'
      ? a.reviews
      : q.kind === 'part'
        ? (a.parts ?? 0)
        : q.kind === 'correct'
          ? (a.correct ?? 0)
          : q.kind === 'game'
            ? (a.games ?? 0)
            : q.kind === 'words'
              ? a.newWords
              : Math.floor(a.seconds / 60);
  return Math.min(q.target, v);
}

/** Nhiệm vụ vừa hoàn thành mà chưa được cộng XP. */
export function questsToReward(qd: QuestDay, a: DayActivity | undefined): QuestKind[] {
  return qd.quests
    .filter((q) => !qd.rewarded.includes(q.kind) && questProgress(q, a) >= q.target)
    .map((q) => q.kind);
}

/* ───────────────────────────── Đóng băng chuỗi ───────────────────────────── */

/** Giá một ngày đóng băng dự trữ. */
export const FREEZE_PRICE_XP = 200;
/** Số ngày dự trữ tối đa có thể giữ cùng lúc. */
export const FREEZE_MAX = 2;

export interface FreezeState extends StreakReserve {
  /** Tổng XP đã dùng để đổi (số dư = tổng XP kiếm được − số này). */
  spentXp: number;
}

export const emptyFreeze = (): FreezeState => ({ owned: [], used: [], spentXp: 0 });

export type BuyResult =
  { ok: true; state: FreezeState } | { ok: false; reason: 'max' | 'xp'; state: FreezeState };

/** Đổi XP lấy một ngày đóng băng dự trữ. */
export function buyFreeze(state: FreezeState, totalXp: number, today: string): BuyResult {
  if (state.owned.length >= FREEZE_MAX) return { ok: false, reason: 'max', state };
  if (totalXp - state.spentXp < FREEZE_PRICE_XP) return { ok: false, reason: 'xp', state };
  return {
    ok: true,
    state: {
      ...state,
      owned: [...state.owned, today],
      spentXp: state.spentXp + FREEZE_PRICE_XP,
    },
  };
}

/** Ghi lại các ngày dự trữ vừa được dùng (từ kết quả `computeStreak`). */
export function applyConsumed(
  state: FreezeState,
  r: { newlyReserved: string[]; consumed: string[] },
): FreezeState {
  if (!r.consumed.length) return state;
  const owned = [...state.owned];
  for (const b of r.consumed) {
    const i = owned.indexOf(b);
    if (i >= 0) owned.splice(i, 1);
  }
  return { ...state, owned, used: [...state.used, ...r.newlyReserved].sort() };
}

/* ───────────────────────────── Huy hiệu ───────────────────────────── */

export interface BadgeStats {
  passedUnits: number;
  wordsKnown: number;
  bestStreak: number;
  /** [số Unit đã đạt, tổng số Unit] theo cấp có nội dung. */
  levels: Record<string, [number, number]>;
  /** Số bài thi thử đã làm đủ mọi phần. */
  examsDone: number;
  /** Tổng số lượt ôn thẻ. */
  reviews: number;
}

export type BadgeIcon = 'unit' | 'level' | 'words' | 'streak' | 'exam' | 'reviews';

export interface BadgeDef {
  id: string;
  label: string;
  icon: BadgeIcon;
  /** [hiện tại, đích]; đạt khi hiện tại ≥ đích. */
  progress: (s: BadgeStats) => [number, number];
  /** Đơn vị khi báo «còn thiếu …». */
  unit: string;
}

const level = (id: string, name: string): BadgeDef => ({
  id: `level-${id}`,
  label: `Hoàn thành ${name}`,
  icon: 'level',
  progress: (s) => s.levels[id] ?? [0, 1],
  unit: 'Unit',
});

export const BADGES: BadgeDef[] = [
  {
    id: 'first-unit',
    label: 'Hoàn thành Unit đầu tiên',
    icon: 'unit',
    progress: (s) => [s.passedUnits, 1],
    unit: 'Unit',
  },
  level('a0', 'phần Nhập môn A0'),
  level('a1', 'cấp A1'),
  level('a2', 'cấp A2'),
  ...[100, 500, 1000].map((n): BadgeDef => ({
    id: `words-${n}`,
    label: `${n.toLocaleString('vi-VN')} từ đã thuộc`,
    icon: 'words',
    progress: (s) => [s.wordsKnown, n],
    unit: 'từ',
  })),
  ...[7, 30, 100].map((n): BadgeDef => ({
    id: `streak-${n}`,
    label: `${n} ngày liên tiếp`,
    icon: 'streak',
    progress: (s) => [s.bestStreak, n],
    unit: 'ngày',
  })),
  {
    id: 'first-exam',
    label: 'Làm xong bài thi thử đầu tiên',
    icon: 'exam',
    progress: (s) => [s.examsDone, 1],
    unit: 'bài thi',
  },
  {
    id: 'reviews-1000',
    label: '1 000 lượt ôn thẻ',
    icon: 'reviews',
    progress: (s) => [s.reviews, 1000],
    unit: 'lượt ôn',
  },
];

export const badgeDone = (b: BadgeDef, s: BadgeStats) => {
  const [cur, goal] = b.progress(s);
  return cur >= goal;
};

/**
 * Ghi ngày đạt cho huy hiệu mới. Huy hiệu đã ghi thì giữ nguyên ngày cũ (kể cả khi số liệu
 * về sau giảm, ví dụ nhập lại bản sao lưu cũ hơn).
 */
export function evaluateBadges(
  s: BadgeStats,
  earned: Record<string, string>,
  today: string,
): { earned: Record<string, string>; newly: string[] } {
  const next = { ...earned };
  const newly: string[] = [];
  for (const b of BADGES) {
    if (next[b.id] || !badgeDone(b, s)) continue;
    next[b.id] = today;
    newly.push(b.id);
  }
  return { earned: next, newly };
}

/** Câu «còn thiếu …» cho huy hiệu chưa đạt. */
export function badgeRemaining(b: BadgeDef, s: BadgeStats): string {
  const [cur, goal] = b.progress(s);
  const left = Math.max(0, goal - cur);
  return `Còn ${left.toLocaleString('vi-VN')} ${b.unit}`;
}
