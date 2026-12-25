/**
 * Nối logic động lực (motivation.ts) với ProgressStore. Mọi dữ liệu nằm trong `meta` nên tự có
 * trong file sao lưu; bản sao lưu cũ không có các khoá này thì dùng giá trị mặc định.
 */
import type { Catalog } from '../../content/schema';
import { computeStreak, dayKey, type StreakInfo } from './activity';
import { nextUnit, unitStatuses } from './course';
import {
  applyConsumed,
  emptyFreeze,
  evaluateBadges,
  generateQuests,
  questsToReward,
  type BadgeStats,
  type FreezeState,
  type QuestDay,
} from './motivation';
import type { DayActivity, ProgressStore, StoredCard, UnitProgress } from './storage/types';

export const META_QUESTS = 'quests';
export const META_FREEZE = 'streakFreeze';
export const META_BADGES = 'badges';
export const META_BEST_STREAK = 'bestStreak';

export async function getFreeze(store: ProgressStore): Promise<FreezeState> {
  const f = await store.getMeta<Partial<FreezeState>>(META_FREEZE);
  return {
    owned: Array.isArray(f?.owned) ? f.owned : [],
    used: Array.isArray(f?.used) ? f.used : [],
    spentXp: typeof f?.spentXp === 'number' ? f.spentXp : 0,
  };
}

/**
 * Chuỗi ngày học có tính ngày đóng băng dự trữ. Nếu vừa phải dùng ngày dự trữ để phủ một ngày
 * bỏ lỡ thì ghi lại ngay, để lần tính sau không dùng lại.
 */
export async function loadStreak(
  store: ProgressStore,
  activity: DayActivity[],
  now = new Date(),
): Promise<{ streak: StreakInfo; freeze: FreezeState }> {
  let freeze = await getFreeze(store);
  const streak = computeStreak(activity, now, freeze);
  if (streak.consumed.length) {
    freeze = applyConsumed(freeze, streak);
    await store.setMeta(META_FREEZE, freeze);
  }
  return { streak, freeze: freeze ?? emptyFreeze() };
}

export const totalXp = (activity: DayActivity[]) => activity.reduce((a, d) => a + d.xp, 0);

/** Nhiệm vụ hôm nay; sinh mới nếu chưa có (một lần mỗi ngày). */
export async function ensureQuests(
  store: ProgressStore,
  input: { catalog: Catalog; units: UnitProgress[]; cards: StoredCard[]; dailyGoalMin: number },
  now = new Date(),
): Promise<QuestDay> {
  const day = dayKey(now);
  const cur = await store.getMeta<QuestDay>(META_QUESTS);
  if (cur?.day === day && Array.isArray(cur.quests)) return cur;
  const next = nextUnit(input.catalog, input.units);
  const prog = next ? input.units.find((u) => u.unitId === next.id) : undefined;
  const t = now.getTime();
  const qd: QuestDay = {
    day,
    quests: generateQuests(day, {
      due: input.cards.filter((c) => !c.suspended && c.fsrs.state !== 0 && c.fsrs.due <= t).length,
      unit: next
        ? { id: next.id, title: next.titleVi, vocabDone: !!prog?.done.includes('vocab') }
        : null,
      // Giống `unitLearned` (games.ts): Unit đã học phần Từ mới thì từ của nó vào trò chơi.
      gamesOpen: input.units.some((u) => u.passed || u.done.includes('vocab')),
      dailyGoalMin: input.dailyGoalMin,
    }),
    rewarded: [],
  };
  await store.setMeta(META_QUESTS, qd);
  return qd;
}

/**
 * Nhiệm vụ hôm nay vừa hoàn thành → XP được cộng (trả về số XP để người gọi cộng vào ngày).
 * Gọi sau mỗi lần ghi hoạt động trong ngày.
 */
export async function claimQuests(store: ProgressStore, today: DayActivity): Promise<number> {
  const qd = await store.getMeta<QuestDay>(META_QUESTS);
  if (!qd || qd.day !== today.day || !Array.isArray(qd.quests)) return 0;
  const add = questsToReward(qd, today);
  if (!add.length) return 0;
  await store.setMeta(META_QUESTS, { ...qd, rewarded: [...qd.rewarded, ...add] });
  return add.length;
}

/** Số liệu cho huy hiệu. */
export function badgeStats(input: {
  catalog: Catalog;
  units: UnitProgress[];
  cards: StoredCard[];
  activity: DayActivity[];
  bestStreak: number;
  /** Số bài thi thử đã làm đủ mọi phần (xem `examComplete` trong exam.ts). */
  examsDone: number;
}): BadgeStats {
  const st = unitStatuses(input.catalog, input.units);
  const levels: Record<string, [number, number]> = {};
  for (const l of input.catalog.levels) {
    if (!l.units.length) continue;
    levels[l.id] = [l.units.filter((u) => st.get(u.id) === 'passed').length, l.units.length];
  }
  return {
    passedUnits: [...st.values()].filter((s) => s === 'passed').length,
    wordsKnown: input.cards.filter(
      (c) => c.kind === 'word' && c.direction === 'ru-vi' && c.fsrs.state === 2,
    ).length,
    bestStreak: input.bestStreak,
    levels,
    examsDone: input.examsDone,
    reviews: input.activity.reduce((a, d) => a + d.reviews, 0),
  };
}

/** Ghi ngày đạt cho huy hiệu mới; trả về toàn bộ ngày đạt và danh sách vừa đạt. */
export async function refreshBadges(
  store: ProgressStore,
  stats: BadgeStats,
  now = new Date(),
): Promise<{ earned: Record<string, string>; newly: string[] }> {
  const old = (await store.getMeta<Record<string, string>>(META_BADGES)) ?? {};
  const r = evaluateBadges(stats, old, dayKey(now));
  if (r.newly.length) await store.setMeta(META_BADGES, r.earned);
  return r;
}
