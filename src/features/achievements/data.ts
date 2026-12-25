/** Tải dữ liệu cho trang Thành tích, thẻ nhiệm vụ ở trang chủ và màn hình ăn mừng. */
import { dayKey } from '../../lib/activity';
import { loadCatalog } from '../../lib/data';
import { examComplete, examKey, type ExamResult } from '../../lib/exam';
import {
  META_BEST_STREAK,
  badgeStats,
  ensureQuests,
  loadStreak,
  refreshBadges,
  totalXp,
} from '../../lib/motivationStore';
import { loadPlanData, type PlanData } from '../../lib/plan-state';
import type { ProgressStore, Settings } from '../../lib/storage/types';

/** Số phút mục tiêu ngày: theo lộ trình nếu có, nếu không theo Cài đặt (giống trang chủ). */
export function dayGoalMinutes(plan: PlanData, settings: Settings): number {
  return plan.state.goal ? plan.state.goal.budget.minutesPerDay : settings.dailyGoalMin;
}

export async function loadAchievements(store: ProgressStore, settings: Settings, now = new Date()) {
  const [catalog, units, cards, activity, best, plan] = await Promise.all([
    loadCatalog(),
    store.listUnits(),
    store.listCards(),
    store.listActivity(),
    store.getMeta<number>(META_BEST_STREAK),
    loadPlanData(),
  ]);
  const { streak, freeze } = await loadStreak(store, activity, now);
  const bestStreak = Math.max(best ?? 0, streak.days);
  if (bestStreak > (best ?? 0)) await store.setMeta(META_BEST_STREAK, bestStreak);
  const exams = await Promise.all(
    catalog.levels.map((l) => store.getMeta<ExamResult>(examKey(l.id))),
  );
  const stats = badgeStats({
    catalog,
    units,
    cards,
    activity,
    bestStreak,
    examsDone: exams.filter(examComplete).length,
  });
  const badges = await refreshBadges(store, stats, now);
  const quests = await ensureQuests(
    store,
    { catalog, units, cards, dailyGoalMin: dayGoalMinutes(plan, settings) },
    now,
  );
  const todayK = dayKey(now);
  return {
    catalog,
    units,
    activity,
    today: activity.find((a) => a.day === todayK),
    streak,
    bestStreak,
    freeze,
    xp: totalXp(activity),
    stats,
    badges,
    quests,
  };
}

export type Achievements = Awaited<ReturnType<typeof loadAchievements>>;

/** «2026-12-25» → «25/12/2026». */
export const viDate = (k: string) => k.split('-').reverse().join('/');
