/**
 * Cầu nối giữa planner thuần (src/lib/planner) và dữ liệu thật của người học:
 * dựng PlannerContext từ danh mục + tiến độ, lưu PlannerState, tự rà soát các tuần đã qua (15.5).
 */
import type { Catalog, Level } from '../../content/schema';
import { loadCatalog } from './data';
import { addDays, fromMs, localDateKey, toMs } from './planner/dates';
import { planner } from './planner/engine';
import type { PlannerContext, SessionContext } from './planner/planner';
import type {
  DateKey,
  FeasibilityOption,
  Goal,
  Pause,
  PlanEvent,
  PlannerState,
  PlanSkill,
  PlanSuggestion,
  WeekActual,
} from './planner/types';
import { nextPart } from './course';
import { getStore, notifyProgress } from './store';
import type { DayActivity, StoredCard, UnitProgress } from './storage/types';
import { UNIT_PARTS } from './storage/types';

/** Sự kiện chưa có thời điểm (Omit phân phối trên từng nhánh của union). */
export type EventInput = PlanEvent extends infer E
  ? E extends PlanEvent
    ? Omit<E, 'at'>
    : never
  : never;

export interface PlanData {
  catalog: Catalog;
  state: PlannerState;
  units: UnitProgress[];
  ctx: PlannerContext;
}

export function buildContext(
  catalog: Catalog,
  units: UnitProgress[],
  state: PlannerState,
  today: DateKey = localDateKey(),
): PlannerContext {
  const partialUnits: Record<string, number> = {};
  for (const u of units)
    if (!u.passed && u.done.length) partialUnits[u.unitId] = u.done.length / UNIT_PARTS.length;
  return {
    today,
    levelHours: catalog.levelHours,
    catalog: catalog.levels,
    completedUnits: units.filter((u) => u.passed).map((u) => u.unitId),
    estimates: state.estimates,
    pauses: state.plan?.pauses ?? [],
    partialUnits,
  };
}

export async function loadPlanData(): Promise<PlanData> {
  const store = getStore();
  const [catalog, units, state] = await Promise.all([
    loadCatalog(),
    store.listUnits(),
    store.getPlannerState(),
  ]);
  return { catalog, units, state, ctx: buildContext(catalog, units, state) };
}

/** Ghi PlannerState (kèm sự kiện vào lịch sử) rồi báo cho các trang tải lại. */
export async function savePlanner(
  state: PlannerState,
  ...events: EventInput[]
): Promise<PlannerState> {
  const at = Date.now();
  const next: PlannerState = {
    ...state,
    history: [...state.history, ...events.map((e) => ({ ...e, at }) as PlanEvent)],
  };
  await getStore().savePlannerState(next);
  notifyProgress();
  return next;
}

/** Cấp gợi ý để bắt đầu: kết quả test gần nhất, hoặc cấp của Unit đang học, hoặc A0. */
export function suggestedFromLevel(state: PlannerState, units: UnitProgress[]): Level {
  if (state.profile?.placement) return state.profile.placement.overall.level;
  const open = units.find((u) => !u.passed);
  return open?.level ?? 'a0';
}

/* ---------------- Bài kiểm tra cuối tuần ---------------- */

export const checkpointKey = (planId: string, week: number) => `checkpoint:${planId}:${week}`;

export interface CheckpointResult {
  at: number;
  percent: number;
  scores: Partial<Record<PlanSkill, number>>;
}

/* ---------------- 15.5: tự rà soát các tuần đã qua ---------------- */

function sumSeconds(activity: DayActivity[], from: DateKey, to: DateKey): number {
  return activity.filter((a) => a.day >= from && a.day <= to).reduce((n, a) => n + a.seconds, 0);
}

export function weekActual(
  weekIndex: number,
  start: DateKey,
  end: DateKey,
  units: UnitProgress[],
  activity: DayActivity[],
  cards: StoredCard[],
  checkpoint: CheckpointResult | undefined,
): WeekActual {
  const from = toMs(start);
  const to = toMs(addDays(end, 1));
  return {
    weekIndex,
    completedUnits: units
      .filter((u) => u.passed && u.updatedAt >= from && u.updatedAt < to)
      .map((u) => u.unitId),
    minutes: Math.round(sumSeconds(activity, start, end) / 60),
    newWords: cards.filter(
      (c) =>
        c.kind === 'word' && c.direction === 'ru-vi' && c.createdAt >= from && c.createdAt < to,
    ).length,
    checkpointScores: checkpoint?.scores ?? {},
  };
}

/** Tuần cuối cùng đã được rà soát của lộ trình hiện tại. */
function lastReviewedWeek(state: PlannerState): number {
  let last = -1;
  for (const e of state.history)
    if (e.kind === 'week-reviewed' && e.review.weekIndex > last) last = e.review.weekIndex;
    else if (e.kind === 'plan-generated') last = -1;
  return last;
}

/**
 * Rà soát mọi tuần đã kết thúc mà chưa rà soát: điều chỉnh lộ trình và lưu gợi ý.
 * Trả về gợi ý của lần rà soát mới nhất (để hiện cho người học), hoặc [].
 */
export async function autoReviewWeeks(today: DateKey = localDateKey()): Promise<PlanSuggestion[]> {
  const store = getStore();
  const state = await store.getPlannerState();
  if (!state.plan || !state.goal) return [];
  const [catalog, units, activity, cards] = await Promise.all([
    loadCatalog(),
    store.listUnits(),
    store.listActivity(),
    store.listCards(),
  ]);
  let plan = state.plan;
  const goal = state.goal;
  let suggestions: PlanSuggestion[] = [];
  const events: EventInput[] = [];
  const done = lastReviewedWeek(state);
  for (const w of plan.weeks) {
    if (w.index <= done || w.end >= today || w.paused) continue;
    const cp = await store.getMeta<CheckpointResult>(checkpointKey(plan.id, w.index));
    const actual = weekActual(w.index, w.start, w.end, units, activity, cards, cp);
    const ctx = buildContext(catalog, units, { ...state, plan }, today);
    const out = planner.reviewWeek(plan, goal, actual, ctx);
    plan = out.plan;
    suggestions = out.suggestions;
    events.push({ kind: 'week-reviewed', review: out.review, suggestions: out.suggestions });
    if (out.carriedMinutes > 0)
      events.push({
        kind: 'adjusted',
        planId: plan.id,
        revision: plan.revision,
        carriedMinutes: out.carriedMinutes,
      });
  }
  if (!events.length) return [];
  await savePlanner({ ...state, plan }, ...events);
  return suggestions;
}

/** Gợi ý của lần rà soát gần nhất (nếu sau đó chưa sinh lại lộ trình). */
export function latestSuggestions(state: PlannerState): PlanSuggestion[] {
  for (let i = state.history.length - 1; i >= 0; i--) {
    const e = state.history[i]!;
    if (e.kind === 'plan-generated') return [];
    if (e.kind === 'week-reviewed') return e.suggestions;
  }
  return [];
}

/* ---------------- Áp dụng thay đổi ---------------- */

/** Đặt mục tiêu mới (hoặc sửa mục tiêu) và sinh lộ trình; giữ tiến độ đã học. */
export async function applyGoal(goal: Goal, data: PlanData): Promise<PlannerState> {
  const { state, ctx } = data;
  const plan = state.plan
    ? planner.regenerate(state.plan, goal, ctx)
    : planner.generatePlan(goal, ctx);
  return savePlanner(
    { ...state, goal, plan },
    { kind: 'goal-set', goal },
    {
      kind: 'plan-generated',
      planId: plan.id,
      revision: plan.revision,
      reason: state.goal ? 'goal-changed' : 'new-goal',
    },
  );
}

export async function applyPause(pause: Pause, data: PlanData): Promise<PlannerState> {
  const { state, ctx } = data;
  if (!state.plan) return state;
  const plan = planner.pause(state.plan, pause, ctx);
  return savePlanner({ ...state, plan }, { kind: 'paused', pause });
}

/** Dữ liệu cho buổi học hôm nay. */
export function sessionContext(
  data: PlanData,
  extra: { dueCards: number; openMistakes: number; minutesDoneToday: number },
): SessionContext {
  const order = data.catalog.levels.flatMap((l) => [...l.units].sort((a, b) => a.order - b.order));
  const byId = new Map(data.units.map((u) => [u.unitId, u]));
  const cur = order.find((u) => !byId.get(u.id)?.passed);
  return {
    ...data.ctx,
    ...extra,
    current: cur ? { unitId: cur.id, nextPart: nextPart(byId.get(cur.id)) } : null,
  };
}

export const todayKey = () => localDateKey();
export const dateOf = (ms: number) => fromMs(ms);

/** Áp một phương án điều chỉnh (mục 15.3) vào mục tiêu đang soạn. */
export function applyOption(goal: Goal, o: FeasibilityOption): Goal {
  switch (o.kind) {
    case 'extend-deadline':
      return { ...goal, deadline: { kind: 'date', date: o.deadline } };
    case 'increase-minutes':
      return {
        ...goal,
        budget: { ...goal.budget, minutesPerDay: o.minutesPerDay, daysPerWeek: o.daysPerWeek },
      };
    case 'lower-target':
      return { ...goal, target: { kind: 'level', level: o.level } };
  }
}
