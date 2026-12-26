/**
 * Bản cài đặt Planner (CLAUDE.md mục 15.3–15.5). Thuần: không đọc đồng hồ, không đụng
 * IndexedDB hay giao diện — mọi thứ đi vào qua tham số. Thiết kế: docs/PLANNER.md.
 */
import { LEVELS } from '../../../content/schema/constants';
import type { CatalogLevel, Level } from '../../../content/schema';
import type { UnitPart } from '../storage/types';
import { addDays, addMonths, diffDays, formatVi, fromMs, numVi, toMs } from './dates';
import {
  PlannerError,
  type Planner,
  type PlannerContext,
  type SessionContext,
  type WeekReviewOutcome,
} from './planner';
import {
  EXAM_LEVEL,
  type DailySession,
  type DateKey,
  type FeasibilityOption,
  type FeasibilityReport,
  type Goal,
  type Milestone,
  type MinutesPerDay,
  type Pace,
  type Pause,
  type Plan,
  type PlanSkill,
  type PlanSuggestion,
  type PlanWeek,
  type RunningAverage,
  type SessionBlock,
  type SkillPriority,
  type WeekActual,
} from './types';

export const MINUTE_OPTIONS: readonly MinutesPerDay[] = [15, 30, 45, 60, 90];

/** Dồn phần thiếu vào một tuần không quá tỉ lệ này của khối lượng tuần đó (15.5). */
export const MAX_CARRY_RATIO = 0.25;
/** Phần ôn tập trong một buổi không vượt tỉ lệ này khi còn bài mới (phần thẻ còn lại để hôm sau). */
export const REVIEW_CAP_RATIO = 0.7;
/** Điểm kiểm tra cuối tuần dưới mức này → kỹ năng yếu, tăng tỉ lệ tuần sau. */
export const WEAK_SCORE = 70;
/** Lượng cộng thêm cho mỗi kỹ năng yếu trước khi chuẩn hoá lại. */
export const WEAK_BOOST = 0.1;
/** Thời lượng bài kiểm tra cuối tuần (phút). */
export const CHECKPOINT_MIN = 5;

/** Thời gian mặc định khi chưa đủ dữ liệu thật (giây). */
export const DEFAULT_SEC = { reviewCard: 12, exercise: 40, game: 180 } as const;
/** Cần ít nhất chừng này mẫu mới tin số trung bình của học viên. */
export const MIN_SAMPLES = 3;

const SKILLS: readonly PlanSkill[] = [
  'vocab',
  'grammar',
  'listening',
  'reading',
  'speaking',
  'writing',
];

export const PRIORITY_WEIGHTS: Record<SkillPriority, Record<PlanSkill, number>> = {
  balanced: {
    vocab: 0.2,
    grammar: 0.2,
    listening: 0.15,
    reading: 0.15,
    speaking: 0.15,
    writing: 0.15,
  },
  'speaking-listening': {
    vocab: 0.15,
    grammar: 0.15,
    listening: 0.25,
    reading: 0.1,
    speaking: 0.25,
    writing: 0.1,
  },
  'reading-writing': {
    vocab: 0.15,
    grammar: 0.15,
    listening: 0.1,
    reading: 0.25,
    speaking: 0.1,
    writing: 0.25,
  },
  exam: { vocab: 0.2, grammar: 0.25, listening: 0.15, reading: 0.15, speaking: 0.1, writing: 0.15 },
};

/* ------------------------------------------------------------------ */
/* Tiện ích                                                            */
/* ------------------------------------------------------------------ */

const li = (l: Level) => LEVELS.indexOf(l);
const LV = (l: Level) => l.toUpperCase();
const round1 = (n: number) => Math.round(n * 10) / 10;

export function targetLevel(goal: Goal): Level {
  return goal.target.kind === 'level' ? goal.target.level : EXAM_LEVEL[goal.target.exam];
}

/**
 * Ngày hạn chót (không tính ngày đó vào quỹ thời gian). Thời hạn theo tháng tính từ ngày đặt
 * mục tiêu (`createdAt`), để hạn không trôi theo mỗi lần sinh lại lộ trình.
 */
export function deadlineOf(goal: Goal): DateKey {
  return goal.deadline.kind === 'date'
    ? goal.deadline.date
    : addMonths(fromMs(goal.createdAt), goal.deadline.months);
}

function inPause(d: DateKey, pauses: readonly Pause[]): boolean {
  return pauses.some((p) => d >= p.from && d <= p.to);
}

/** Số ngày học được (không nằm trong đợt tạm nghỉ) trong [from, to). */
export function activeDays(from: DateKey, to: DateKey, pauses: readonly Pause[] = []): number {
  const n = diffDays(from, to);
  if (n <= 0) return 0;
  if (!pauses.length) return n;
  let k = 0;
  for (let i = 0; i < n; i++) if (!inPause(addDays(from, i), pauses)) k++;
  return k;
}

/** Phút học mỗi tuần theo quỹ thời gian. */
const weekMinutes = (b: Goal['budget']) => b.minutesPerDay * b.daysPerWeek;

export function avgSec(r: RunningAverage | undefined, fallback: number): number {
  return r && r.samples >= MIN_SAMPLES && r.avgSec > 0 ? r.avgSec : fallback;
}

/* ------------------------------------------------------------------ */
/* Khối lượng việc                                                     */
/* ------------------------------------------------------------------ */

/** Một phần việc của lộ trình: một Unit (có thể chưa soạn) hoặc cả một cấp chưa lên danh sách Unit. */
export interface WorkItem {
  level: Level;
  /** null = Unit chưa được soạn hoặc cấp chưa có danh sách Unit. */
  unitId: string | null;
  /** Thứ tự Unit trong cấp (0 nếu là cả cấp). */
  order: number;
  /** Phút học cần, đã gồm ôn tập, luyện kỹ năng và trò chơi. */
  minutes: number;
  vocab: number;
}

function levelInfo(ctx: PlannerContext, l: Level): CatalogLevel | undefined {
  return ctx.catalog.find((c) => c.id === l);
}

/** Phút học ước tính cho một Unit của cấp l (giờ của cấp chia đều cho số Unit dự kiến). */
export function unitMinutes(ctx: PlannerContext, l: Level): number {
  const info = levelInfo(ctx, l);
  const total = ctx.levelHours.hours[l] * 60;
  return info && info.unitsPlanned > 0 ? total / info.unitsPlanned : total;
}

function levelOfUnit(ctx: PlannerContext, unitId: string): Level | null {
  for (const L of ctx.catalog) if (L.units.some((u) => u.id === unitId)) return L.id;
  return null;
}

/** Các phần việc còn lại để đi từ đầu cấp `from` đến hết cấp `to` (bỏ Unit đã xong). */
export function buildWork(from: Level, to: Level, ctx: PlannerContext): WorkItem[] {
  const done = new Set(ctx.completedUnits);
  const out: WorkItem[] = [];
  for (let i = li(from); i <= li(to); i++) {
    const l = LEVELS[i]!;
    const info = levelInfo(ctx, l);
    const prevVocab = i > 0 ? (levelInfo(ctx, LEVELS[i - 1]!)?.vocabTarget ?? 0) : 0;
    const vocabDelta = Math.max(0, (info?.vocabTarget ?? 0) - prevVocab);
    const planned = info?.unitsPlanned ?? 0;
    if (planned > 0) {
      const per = unitMinutes(ctx, l);
      for (let k = 1; k <= planned; k++) {
        const u = info!.units.find((x) => x.order === k);
        if (u && done.has(u.id)) continue;
        const frac = u ? Math.min(0.95, Math.max(0, ctx.partialUnits?.[u.id] ?? 0)) : 0;
        out.push({
          level: l,
          unitId: u?.id ?? null,
          order: k,
          minutes: per * (1 - frac),
          vocab: u ? u.vocabCount : vocabDelta / planned,
        });
      }
    } else {
      out.push({
        level: l,
        unitId: null,
        order: 0,
        minutes: ctx.levelHours.hours[l] * 60,
        vocab: vocabDelta,
      });
    }
  }
  return out;
}

const sumMinutes = (w: readonly WorkItem[]) => w.reduce((a, x) => a + x.minutes, 0);

/** Các cấp trong khoảng mà web chưa có đủ Unit. */
export function levelsMissingContent(from: Level, to: Level, ctx: PlannerContext): Level[] {
  const out: Level[] = [];
  for (let i = li(from); i <= li(to); i++) {
    const info = levelInfo(ctx, LEVELS[i]!);
    if (!info || info.unitsPlanned === 0 || info.units.length < info.unitsPlanned)
      out.push(LEVELS[i]!);
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* 15.3 Tính khả thi                                                   */
/* ------------------------------------------------------------------ */

/** Ngày sớm nhất mà quỹ thời gian `budget` đủ cho `neededMin` phút, tính từ `today`. */
export function completionDate(
  neededMin: number,
  budget: Goal['budget'],
  today: DateKey,
  pauses: readonly Pause[] = [],
): DateKey {
  const perDay = weekMinutes(budget) / 7;
  if (neededMin <= 0) return today;
  let acc = 0;
  let d = today;
  // Tối đa 30 năm — chỉ để vòng lặp chắc chắn dừng.
  for (let i = 0; i < 365 * 30; i++) {
    if (!inPause(d, pauses)) acc += perDay;
    d = addDays(d, 1);
    if (acc >= neededMin - 1e-6) return d;
  }
  return d;
}

function feasibilityOptions(
  goal: Goal,
  ctx: PlannerContext,
  neededMin: number,
  deadline: DateKey,
): FeasibilityOption[] {
  const pauses = ctx.pauses ?? [];
  const days = activeDays(ctx.today, deadline, pauses);
  const opts: FeasibilityOption[] = [];

  // 1. Kéo dài thời hạn.
  const ext = completionDate(neededMin, goal.budget, ctx.today, pauses);
  if (ext > deadline)
    opts.push({
      kind: 'extend-deadline',
      deadline: ext,
      weeks: Math.ceil(diffDays(ctx.today, ext) / 7),
    });

  // 2. Tăng thời gian học: tổ hợp ít phút/tuần nhất mà vẫn kịp; ưu tiên giữ số ngày.
  if (days > 0) {
    let best: { m: MinutesPerDay; d: number; w: number } | null = null;
    for (const m of MINUTE_OPTIONS)
      for (let d = goal.budget.daysPerWeek; d <= 7; d++) {
        if (m < goal.budget.minutesPerDay) continue;
        if (m === goal.budget.minutesPerDay && d === goal.budget.daysPerWeek) continue;
        const w = m * d;
        if ((w * days) / 7 + 1e-6 < neededMin) continue;
        if (!best || w < best.w || (w === best.w && d < best.d)) best = { m, d, w };
      }
    if (best) opts.push({ kind: 'increase-minutes', minutesPerDay: best.m, daysPerWeek: best.d });
  }

  // 3. Hạ mục tiêu: cấp cao nhất làm kịp với quỹ hiện có.
  const avail = (weekMinutes(goal.budget) * days) / 7;
  const to = targetLevel(goal);
  for (let i = li(to) - 1; i >= li(goal.fromLevel); i--) {
    const l = LEVELS[i]!;
    if (sumMinutes(buildWork(goal.fromLevel, l, ctx)) <= avail + 1e-6) {
      opts.push({ kind: 'lower-target', level: l });
      break;
    }
  }
  return opts;
}

export function describeOption(o: PlanSuggestion, goal: Goal): string {
  switch (o.kind) {
    case 'extend-deadline':
      return `Kéo dài thời hạn tới ${formatVi(o.deadline)} (khoảng ${o.weeks} tuần).`;
    case 'increase-minutes':
      return o.daysPerWeek === goal.budget.daysPerWeek
        ? `Tăng lên ${o.minutesPerDay} phút mỗi ngày.`
        : `Học ${o.daysPerWeek} ngày mỗi tuần, ${o.minutesPerDay} phút mỗi ngày.`;
    case 'lower-target':
      return `Hạ mục tiêu xuống cấp ${LV(o.level)}.`;
    case 'shorten-deadline':
      return `Rút ngắn thời hạn: có thể xong trước ${formatVi(o.deadline)}.`;
    case 'raise-target':
      return `Nâng mục tiêu lên cấp ${LV(o.level)}.`;
  }
}

function checkFeasibility(goal: Goal, ctx: PlannerContext): FeasibilityReport {
  const to = targetLevel(goal);
  const deadline = deadlineOf(goal);
  const pauses = ctx.pauses ?? [];
  const days = activeDays(ctx.today, deadline, pauses);
  const weeks = round1(Math.max(0, diffDays(ctx.today, deadline)) / 7);
  const missing = li(to) >= li(goal.fromLevel) ? levelsMissingContent(goal.fromLevel, to, ctx) : [];

  if (li(to) < li(goal.fromLevel))
    return {
      feasible: false,
      hoursNeeded: 0,
      hoursAvailable: 0,
      weeks,
      levelsMissingContent: [],
      options: [],
      message: `Mục tiêu ${LV(to)} thấp hơn cấp xuất phát ${LV(goal.fromLevel)}. Hãy chọn mục tiêu cao hơn.`,
    };

  const neededMin = sumMinutes(buildWork(goal.fromLevel, to, ctx));
  const availMin = (weekMinutes(goal.budget) * days) / 7;
  const hoursNeeded = Math.round(neededMin / 60);
  const hoursAvailable = Math.round(availMin / 60);
  const feasible = days > 0 && availMin + 1e-6 >= neededMin;
  const note = missing.length
    ? ` Nội dung cấp ${missing.map(LV).join(', ')} đang được bổ sung; lộ trình vẫn tính đủ giờ cho các cấp này và xếp bài khi có.`
    : '';
  if (feasible)
    return {
      feasible,
      hoursNeeded,
      hoursAvailable,
      weeks,
      levelsMissingContent: missing,
      options: [],
      message: `Khả thi: cần khoảng ${numVi(hoursNeeded)} giờ, bạn có khoảng ${numVi(hoursAvailable)} giờ trong ${numVi(weeks)} tuần.${note}`,
    };
  const options = feasibilityOptions(goal, ctx, neededMin, deadline);
  const msg =
    days <= 0
      ? 'Chưa khả thi: thời hạn đã qua hoặc trùng hôm nay.'
      : `Chưa khả thi: cần khoảng ${numVi(hoursNeeded)} giờ nhưng bạn chỉ có khoảng ${numVi(hoursAvailable)} giờ trong ${numVi(weeks)} tuần.`;
  return {
    feasible,
    hoursNeeded,
    hoursAvailable,
    weeks,
    levelsMissingContent: missing,
    options,
    message: `${msg} Hãy chọn một cách điều chỉnh bên dưới.${note}`,
  };
}

/* ------------------------------------------------------------------ */
/* 15.4 Sinh lộ trình                                                  */
/* ------------------------------------------------------------------ */

function normalize(w: Record<PlanSkill, number>): Record<PlanSkill, number> {
  const sum = SKILLS.reduce((a, k) => a + w[k], 0);
  return Object.fromEntries(SKILLS.map((k) => [k, w[k] / sum])) as Record<PlanSkill, number>;
}

/** Xếp các phần việc vào tuần, rải đều tới hạn chót. */
function layout(
  goal: Goal,
  ctx: PlannerContext,
  work: WorkItem[],
  deadline: DateKey,
  pauses: readonly Pause[],
): { weeks: PlanWeek[]; milestones: Milestone[] } {
  const total = sumMinutes(work);
  const days = activeDays(ctx.today, deadline, pauses);
  const rate = days > 0 ? total / days : 0;
  const weeks: PlanWeek[] = [];
  const milestones: Milestone[] = [];
  // Phút kết thúc (cộng dồn) của từng phần việc.
  const ends: number[] = [];
  work.reduce((a, x, i) => (ends[i] = a + x.minutes), 0);

  let consumed = 0;
  let item = 0;
  for (
    let ws = ctx.today, idx = 0;
    ws < deadline && item < work.length;
    ws = addDays(ws, 7), idx++
  ) {
    const we = addDays(ws, 6) < deadline ? addDays(ws, 6) : addDays(deadline, -1);
    const act = activeDays(ws, addDays(we, 1), pauses);
    const isLast = we === addDays(deadline, -1);
    const alloc = isLast ? total - consumed : rate * act;
    const from = consumed;
    const to = Math.min(total, consumed + alloc);
    const units: string[] = [];
    const perLevel = new Map<Level, number>();
    let vocab = 0;
    let contentMissing = false;
    for (let i = item; i < work.length; i++) {
      const start = ends[i]! - work[i]!.minutes;
      if (start >= to - 1e-6) break;
      const overlap = Math.min(ends[i]!, to) - Math.max(start, from);
      if (overlap <= 1e-6) continue;
      const w = work[i]!;
      if (w.unitId) {
        if (!units.includes(w.unitId)) units.push(w.unitId);
      } else contentMissing = true;
      perLevel.set(w.level, (perLevel.get(w.level) ?? 0) + overlap);
      vocab += (w.vocab * overlap) / w.minutes;
    }
    // Mốc đạt cấp: phần việc cuối cùng của cấp kết thúc trong tuần này.
    while (item < work.length && ends[item]! <= to + 1e-6) {
      const w = work[item]!;
      const lastOfLevel = work[item + 1]?.level !== w.level;
      if (lastOfLevel) {
        const info = levelInfo(ctx, w.level);
        if (info && info.exam !== '—')
          milestones.push({
            kind: 'mock-exam',
            level: w.level,
            date: we,
            label: `Thi thử ${info.exam}`,
          });
        milestones.push({
          kind: 'level-reached',
          level: w.level,
          date: we,
          label: `Đạt cấp ${LV(w.level)}`,
        });
      }
      item++;
    }
    const lvl =
      [...perLevel.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ??
      work[Math.min(item, work.length - 1)]!.level;
    weeks.push({
      index: idx,
      start: ws,
      end: we,
      level: lvl,
      units,
      contentMissing,
      vocabTarget: Math.round(vocab),
      plannedMinutes: Math.round(to - from),
      skillWeights: { ...PRIORITY_WEIGHTS[goal.priority] },
      checkpoint: { id: `w${idx + 1}`, date: we },
      carriedOver: { units: [], minutes: 0 },
      paused: act === 0,
    });
    consumed = to;
  }
  milestones.push({
    kind: 'goal',
    level: targetLevel(goal),
    date: deadline,
    label: `Hạn mục tiêu ${LV(targetLevel(goal))}`,
  });
  if (goal.target.kind === 'exam' && goal.target.examDate)
    milestones.push({
      kind: 'exam',
      level: targetLevel(goal),
      date: goal.target.examDate,
      label: 'Ngày thi',
    });
  milestones.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  return { weeks, milestones };
}

function generatePlan(goal: Goal, ctx: PlannerContext): Plan {
  const report = checkFeasibility(goal, ctx);
  if (!report.feasible) throw new PlannerError(report.message, report);
  const deadline = deadlineOf(goal);
  const pauses = (ctx.pauses ?? []).filter((p) => p.to >= ctx.today);
  const work = buildWork(goal.fromLevel, targetLevel(goal), ctx);
  const { weeks, milestones } = layout(goal, ctx, work, deadline, pauses);
  return {
    id: `plan-${goal.id}`,
    goalId: goal.id,
    revision: 1,
    createdAt: toMs(ctx.today),
    start: ctx.today,
    end: weeks.at(-1)?.end ?? ctx.today,
    weeks,
    milestones,
    pauses,
  };
}

function regenerate(plan: Plan, goal: Goal, ctx: PlannerContext): Plan {
  const pauses = [...plan.pauses, ...(ctx.pauses ?? [])].filter(
    (p, i, a) => p.to >= ctx.today && a.findIndex((q) => q.from === p.from && q.to === p.to) === i,
  );
  const next = generatePlan(goal, { ...ctx, pauses });
  return { ...next, id: plan.id, revision: plan.revision + 1 };
}

/* ------------------------------------------------------------------ */
/* Tạm nghỉ                                                            */
/* ------------------------------------------------------------------ */

function pause(plan: Plan, p: Pause, _ctx: PlannerContext): Plan {
  const len = diffDays(p.from, p.to) + 1;
  if (len <= 0) return plan;
  const shift = Math.ceil(len / 7) * 7;
  const k = shift / 7;
  const cut = plan.weeks.findIndex((w) => w.end >= p.from);
  if (cut < 0) return { ...plan, pauses: [...plan.pauses, p], revision: plan.revision + 1 };
  const pivot = plan.weeks[cut]!.start;
  const before = plan.weeks.slice(0, cut);
  const inserted: PlanWeek[] = Array.from({ length: k }, (_, i) => {
    const start = addDays(pivot, i * 7);
    return {
      index: 0,
      start,
      end: addDays(start, 6),
      level: plan.weeks[cut]!.level,
      units: [],
      contentMissing: false,
      vocabTarget: 0,
      plannedMinutes: 0,
      skillWeights: { ...plan.weeks[cut]!.skillWeights },
      checkpoint: { id: '', date: addDays(start, 6) },
      carriedOver: { units: [], minutes: 0 },
      paused: true,
    };
  });
  const after = plan.weeks.slice(cut).map((w) => ({
    ...w,
    start: addDays(w.start, shift),
    end: addDays(w.end, shift),
    checkpoint: { ...w.checkpoint, date: addDays(w.checkpoint.date, shift) },
  }));
  const weeks = [...before, ...inserted, ...after].map((w, i) => ({
    ...w,
    index: i,
    checkpoint: { id: w.paused && !w.checkpoint.id ? '' : `w${i + 1}`, date: w.checkpoint.date },
  }));
  const milestones = plan.milestones.map((m) =>
    (m.kind === 'level-reached' || m.kind === 'mock-exam') && m.date >= pivot
      ? { ...m, date: addDays(m.date, shift) }
      : m,
  );
  milestones.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  return {
    ...plan,
    revision: plan.revision + 1,
    end: weeks.at(-1)!.end,
    weeks,
    milestones,
    pauses: [...plan.pauses, p],
  };
}

/* ------------------------------------------------------------------ */
/* 15.5 Đánh giá tuần và tự điều chỉnh                                 */
/* ------------------------------------------------------------------ */

function reviewWeek(
  plan: Plan,
  goal: Goal,
  actual: WeekActual,
  ctx: PlannerContext,
): WeekReviewOutcome {
  const idx = plan.weeks.findIndex((w) => w.index === actual.weekIndex);
  if (idx < 0) throw new PlannerError(`Không có tuần ${actual.weekIndex} trong lộ trình.`);
  const week = plan.weeks[idx]!;
  const done = new Set([...ctx.completedUnits, ...actual.completedUnits]);
  const planned = [...new Set([...week.carriedOver.units, ...week.units])];
  const lastWeekOf = new Map<string, number>();
  plan.weeks.forEach((w, i) =>
    [...w.units, ...w.carriedOver.units].forEach((u) => lastWeekOf.set(u, i)),
  );
  const firstWeekOf = new Map<string, number>();
  plan.weeks.forEach((w, i) => w.units.forEach((u) => firstWeekOf.has(u) || firstWeekOf.set(u, i)));

  const missingUnits = planned.filter((u) => !done.has(u) && (lastWeekOf.get(u) ?? idx) <= idx);
  let missingMin = missingUnits.reduce((a, u) => {
    const l = levelOfUnit(ctx, u);
    return a + (l ? unitMinutes(ctx, l) : 0);
  }, 0);
  // Thiếu phút học (Unit kéo dài sang tuần sau, hoặc tuần không có Unit) cũng tính là thiếu,
  // trừ khi mọi Unit của tuần đã xong.
  const allDone = planned.length > 0 && planned.every((u) => done.has(u));
  if (!week.paused && !allDone)
    missingMin = Math.max(missingMin, week.plannedMinutes - actual.minutes);
  const aheadUnits = [...done].filter((u) => (firstWeekOf.get(u) ?? -1) > idx);

  let pace: Pace = 'on-track';
  if (missingMin > 0.1 * Math.max(1, week.plannedMinutes)) pace = 'behind';
  else if (
    aheadUnits.length > 0 ||
    (!missingUnits.length && actual.minutes > 1.2 * week.plannedMinutes)
  )
    pace = 'ahead';

  const weakSkills = SKILLS.filter((k) => {
    const s = actual.checkpointScores[k];
    return s !== undefined && s < WEAK_SCORE;
  });

  const weeks = plan.weeks.map((w) => ({
    ...w,
    carriedOver: { units: [...w.carriedOver.units], minutes: w.carriedOver.minutes },
    skillWeights: { ...w.skillWeights },
  }));

  // Dồn phần thiếu vào các tuần sau, mỗi tuần nhận tối đa 25% khối lượng của nó.
  let left = pace === 'behind' ? missingMin : 0;
  let carriedMinutes = 0;
  let unitsPlaced = false;
  for (let i = idx + 1; i < weeks.length && left > 1e-6; i++) {
    const w = weeks[i]!;
    if (w.paused) continue;
    const base = w.plannedMinutes - w.carriedOver.minutes;
    const room = MAX_CARRY_RATIO * base - w.carriedOver.minutes;
    if (room <= 1e-6) continue;
    const add = Math.min(room, left);
    w.carriedOver.minutes += Math.round(add);
    w.plannedMinutes += Math.round(add);
    if (!unitsPlaced && missingUnits.length) {
      w.carriedOver.units.push(...missingUnits.filter((u) => !w.carriedOver.units.includes(u)));
      unitsPlaced = true;
    }
    left -= add;
    carriedMinutes += add;
  }

  // Kỹ năng yếu: tăng tỉ lệ ở tuần sau.
  const next = weeks[idx + 1];
  if (next && weakSkills.length) {
    const w = { ...next.skillWeights };
    for (const k of weakSkills) w[k] += WEAK_BOOST;
    next.skillWeights = normalize(w);
  }

  const suggestions: PlanSuggestion[] = [];
  const deadline = deadlineOf(goal);
  const doneCtx = { ...ctx, completedUnits: [...done], pauses: plan.pauses };
  let adjusted: Plan = { ...plan, revision: plan.revision + 1, weeks };
  if (pace === 'behind') {
    // Kiểm tra lại phần còn lại với quỹ thời gian tới hạn: không đủ thì đề xuất phương án (15.3).
    // Đủ nhưng không dồn hết trong giới hạn 25%/tuần thì rải lại đều tới hạn.
    const report = checkFeasibility(goal, doneCtx);
    if (!report.feasible) suggestions.push(...report.options);
    else if (left > 1e-6) adjusted = regenerate(plan, goal, doneCtx);
  }
  if (pace === 'ahead') {
    const remaining = sumMinutes(buildWork(goal.fromLevel, targetLevel(goal), doneCtx));
    const finish = completionDate(remaining, goal.budget, ctx.today, plan.pauses);
    if (diffDays(finish, deadline) >= 7)
      suggestions.push({ kind: 'shorten-deadline', deadline: finish });
    const up = LEVELS[li(targetLevel(goal)) + 1];
    if (up) {
      const need = sumMinutes(buildWork(goal.fromLevel, up, doneCtx));
      const avail = (weekMinutes(goal.budget) * activeDays(ctx.today, deadline, plan.pauses)) / 7;
      if (need <= avail) suggestions.push({ kind: 'raise-target', level: up });
    }
  }

  return {
    review: {
      weekIndex: actual.weekIndex,
      reviewedAt: toMs(ctx.today),
      plannedUnits: planned,
      actual,
      pace,
      weakSkills,
    },
    plan: adjusted,
    suggestions,
    carriedMinutes: Math.round(carriedMinutes),
    uncarriedMinutes: Math.round(Math.max(0, left)),
  };
}

/* ------------------------------------------------------------------ */
/* 15.4 Ghép buổi học hằng ngày                                        */
/* ------------------------------------------------------------------ */

/** Kỹ năng ưu tiên của tuần: tỉ lệ cao nhất, trừ từ vựng (đã có trong ôn tập và bài mới). */
export function focusSkill(w: Record<PlanSkill, number>): PlanSkill {
  return (SKILLS.filter((k) => k !== 'vocab') as PlanSkill[]).reduce((a, b) =>
    w[b] > w[a] ? b : a,
  );
}

function buildDailySession(
  plan: Plan,
  goal: Goal,
  date: DateKey,
  ctx: SessionContext,
): DailySession {
  const total = goal.budget.minutesPerDay;
  const week =
    plan.weeks.find((w) => date >= w.start && date <= w.end) ?? plan.weeks.at(-1) ?? null;
  const est = ctx.estimates;
  const reviewNeed = Math.ceil(
    (ctx.dueCards * avgSec(est.reviewCard, DEFAULT_SEC.reviewCard) +
      ctx.openMistakes * avgSec(est.exercise, DEFAULT_SEC.exercise)) /
      60,
  );
  const blocks: SessionBlock[] = [];
  const paused = !week || week.paused || inPause(date, plan.pauses);

  if (paused) {
    // Tạm nghỉ: không phạt, chỉ gợi ý ôn nhẹ nếu có thẻ đến hạn.
    if (reviewNeed > 0) blocks.push({ kind: 'review', minutes: Math.min(total, reviewNeed) });
    return { date, minutes: blocks.reduce((a, b) => a + b.minutes, 0), blocks };
  }

  const done = new Set(ctx.completedUnits);
  const nextUnit =
    ctx.current ??
    ((): { unitId: string; nextPart: string } | null => {
      const u = [...week.carriedOver.units, ...week.units].find((x) => !done.has(x));
      return u ? { unitId: u, nextPart: 'goals' } : null;
    })();

  const reviewCap = nextUnit ? Math.floor(total * REVIEW_CAP_RATIO) : total;
  const review = Math.min(reviewNeed, reviewCap);
  if (review > 0) blocks.push({ kind: 'review', minutes: review });
  let rest = total - review;

  if (nextUnit && rest > 0) {
    const m = Math.max(1, Math.round(rest * 0.6));
    blocks.push({
      kind: 'new-unit',
      minutes: m,
      ref: { unitId: nextUnit.unitId, part: nextUnit.nextPart as UnitPart },
    });
    rest -= m;
  }
  if (rest > 0) {
    let skill = Math.round(rest * (nextUnit ? 0.6 : 0.7));
    if (date === week.checkpoint.date && week.checkpoint.id) {
      const c = Math.min(CHECKPOINT_MIN, rest);
      blocks.push({ kind: 'checkpoint', minutes: c, ref: { testId: week.checkpoint.id } });
      rest -= c;
      skill = Math.min(skill, rest);
    }
    if (skill > 0) {
      blocks.push({ kind: 'skill', minutes: skill, skill: focusSkill(week.skillWeights) });
      rest -= skill;
    }
    if (rest > 0) blocks.push({ kind: 'game', minutes: rest });
  }
  // Thứ tự cố định: ôn tập → bài mới → kỹ năng → kiểm tra tuần → trò chơi.
  const order: SessionBlock['kind'][] = [
    'review',
    'new-unit',
    'skill',
    'checkpoint',
    'game',
    'mock-exam',
  ];
  blocks.sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind));
  return { date, minutes: blocks.reduce((a, b) => a + b.minutes, 0), blocks };
}

export function createPlanner(): Planner {
  return { checkFeasibility, generatePlan, buildDailySession, reviewWeek, pause, regenerate };
}

export const planner: Planner = createPlanner();
