import { describe, expect, it } from 'vitest';
import type { CatalogLevel, CatalogUnit, Level } from '../../content/schema';
import levelHoursJson from '../../content/config/level-hours.json';
import { addDays, addMonths, diffDays, toMs } from '../../src/lib/planner/dates';
import {
  MAX_CARRY_RATIO,
  PRIORITY_WEIGHTS,
  buildWork,
  createPlanner,
  describeOption,
  targetLevel,
} from '../../src/lib/planner/engine';
import {
  PlannerError,
  type PlannerContext,
  type SessionContext,
} from '../../src/lib/planner/planner';
import {
  DEFAULT_ESTIMATES,
  type Goal,
  type LevelHoursConfig,
  type MinutesPerDay,
} from '../../src/lib/planner/types';

const levelHours = levelHoursJson as LevelHoursConfig;
const planner = createPlanner();
const TODAY = '2027-01-04';

const unit = (level: Level, order: number): CatalogUnit => ({
  id: `${level}-${String(order).padStart(2, '0')}`,
  level,
  order,
  titleRu: 'Уро́к',
  titleVi: 'Bài',
  minutes: 45,
  topics: [],
  art: 'dome' as const,
  vocabCount: 20,
  exerciseCount: 30,
});
const lvl = (id: Level, exam: string, vocabTarget: number, unitsPlanned: number, have: number) =>
  ({
    id,
    title: id,
    exam,
    canDo: '',
    vocabTarget,
    unitsPlanned,
    units: Array.from({ length: have }, (_, i) => unit(id, i + 1)),
  }) satisfies CatalogLevel;

const catalog: CatalogLevel[] = [
  lvl('a0', '—', 150, 6, 6),
  lvl('a1', 'ТРКИ ТЭУ', 780, 14, 3),
  lvl('a2', 'ТРКИ ТБУ', 1300, 0, 0),
  lvl('b1', 'ТРКИ-1', 2300, 0, 0),
  lvl('b2', 'ТРКИ-2', 10000, 0, 0),
  lvl('c1', 'ТРКИ-3', 12000, 0, 0),
  lvl('c2', 'ТРКИ-4', 20000, 0, 0),
];

const ctx = (over: Partial<PlannerContext> = {}): PlannerContext => ({
  today: TODAY,
  levelHours,
  catalog,
  completedUnits: [],
  estimates: structuredClone(DEFAULT_ESTIMATES),
  ...over,
});

const goal = (over: Partial<Goal> = {}): Goal => ({
  id: 'g1',
  fromLevel: 'a0',
  target: { kind: 'level', level: 'a1' },
  deadline: { kind: 'months', months: 12 },
  budget: { daysPerWeek: 7, minutesPerDay: 60, weekdays: [] },
  priority: 'balanced',
  createdAt: toMs(TODAY),
  ...over,
});

const sctx = (over: Partial<SessionContext> = {}): SessionContext => ({
  ...ctx(),
  dueCards: 0,
  openMistakes: 0,
  current: null,
  minutesDoneToday: 0,
  ...over,
});

describe('cấu hình số giờ', () => {
  it('có nguồn, ghi rõ là ước tính, đủ 7 cấp', () => {
    expect(levelHours.estimate).toBe(true);
    expect(levelHours.sources.length).toBeGreaterThanOrEqual(2);
    expect(Object.keys(levelHours.hours)).toHaveLength(7);
    // A0 + A1 = 120 giờ × 1,5 (xem method trong file cấu hình).
    expect(levelHours.hours.a0 + levelHours.hours.a1).toBe(180);
  });
});

describe('khối lượng việc', () => {
  it('chia giờ của cấp đều cho số Unit dự kiến, đánh dấu Unit chưa soạn', () => {
    const w = buildWork('a0', 'a1', ctx());
    expect(w).toHaveLength(6 + 14);
    expect(w[0]!.minutes).toBeCloseTo((30 * 60) / 6);
    expect(w.filter((x) => x.level === 'a1' && x.unitId)).toHaveLength(3);
    expect(w.filter((x) => x.unitId === null)).toHaveLength(11);
    expect(w.reduce((a, x) => a + x.minutes, 0)).toBeCloseTo(180 * 60);
  });
  it('Unit đang học dở chỉ tính phần còn lại', () => {
    const w = buildWork('a0', 'a0', ctx({ partialUnits: { 'a0-01': 0.5 } }));
    expect(w[0]!.minutes).toBeCloseTo(150);
    expect(w[1]!.minutes).toBeCloseTo(300);
  });
  it('bỏ Unit đã xong; cấp chưa có danh sách Unit là một khối', () => {
    const w = buildWork('a0', 'a2', ctx({ completedUnits: ['a0-01', 'a0-02'] }));
    expect(w.some((x) => x.unitId === 'a0-01')).toBe(false);
    const a2 = w.filter((x) => x.level === 'a2');
    expect(a2).toHaveLength(1);
    expect(a2[0]!.minutes).toBe(120 * 60);
  });
});

describe('15.3 tính khả thi', () => {
  it('đủ giờ → khả thi, báo cấp đang bổ sung nội dung', () => {
    const r = planner.checkFeasibility(goal(), ctx());
    expect(r.feasible).toBe(true);
    expect(r.hoursNeeded).toBe(180);
    expect(r.hoursAvailable).toBe(365);
    expect(r.options).toEqual([]);
    expect(r.levelsMissingContent).toEqual(['a1']);
    expect(r.message).toMatch(/^Khả thi/);
    expect(r.message).toMatch(/đang được bổ sung/);
  });

  it('thiếu giờ → nói thẳng và đưa đủ 3 phương án', () => {
    const g = goal({
      deadline: { kind: 'months', months: 6 },
      budget: { daysPerWeek: 7, minutesPerDay: 30, weekdays: [] },
    });
    const r = planner.checkFeasibility(g, ctx());
    expect(r.feasible).toBe(false);
    expect(r.message).toMatch(/^Chưa khả thi: cần khoảng 180 giờ/);
    const kinds = r.options.map((o) => o.kind);
    expect(kinds).toEqual(['extend-deadline', 'increase-minutes', 'lower-target']);
    const ext = r.options[0]!;
    if (ext.kind !== 'extend-deadline') throw new Error();
    // 180 giờ / 3,5 giờ mỗi tuần ≈ 360 ngày.
    expect(diffDays(TODAY, ext.deadline)).toBe(360);
    expect(r.options[1]).toEqual({ kind: 'increase-minutes', minutesPerDay: 60, daysPerWeek: 7 });
    expect(r.options[2]).toEqual({ kind: 'lower-target', level: 'a0' });
    for (const o of r.options) expect(describeOption(o, g)).toMatch(/\.$/);
  });

  it('mỗi phương án đề xuất đều thực sự khả thi', () => {
    const g = goal({
      fromLevel: 'a1',
      target: { kind: 'level', level: 'b1' },
      deadline: { kind: 'months', months: 4 },
      budget: { daysPerWeek: 4, minutesPerDay: 30, weekdays: [] },
    });
    const r = planner.checkFeasibility(g, ctx());
    expect(r.feasible).toBe(false);
    for (const o of r.options) {
      const g2: Goal =
        o.kind === 'extend-deadline'
          ? { ...g, deadline: { kind: 'date', date: o.deadline } }
          : o.kind === 'increase-minutes'
            ? {
                ...g,
                budget: { ...g.budget, minutesPerDay: o.minutesPerDay, daysPerWeek: o.daysPerWeek },
              }
            : { ...g, target: { kind: 'level', level: o.level } };
      expect(planner.checkFeasibility(g2, ctx()).feasible, o.kind).toBe(true);
    }
  });

  it('không có tổ hợp phút/ngày nào đủ thì không đề xuất tăng phút', () => {
    const g = goal({
      target: { kind: 'level', level: 'c2' },
      deadline: { kind: 'months', months: 1 },
    });
    const r = planner.checkFeasibility(g, ctx());
    expect(r.options.some((o) => o.kind === 'increase-minutes')).toBe(false);
    expect(r.options.some((o) => o.kind === 'extend-deadline')).toBe(true);
  });

  it('thời hạn đã qua, mục tiêu thấp hơn cấp xuất phát', () => {
    expect(
      planner.checkFeasibility(goal({ deadline: { kind: 'date', date: TODAY } }), ctx()).feasible,
    ).toBe(false);
    const r = planner.checkFeasibility(goal({ fromLevel: 'a2' }), ctx());
    expect(r.feasible).toBe(false);
    expect(r.message).toMatch(/thấp hơn cấp xuất phát/);
  });

  it('mục tiêu theo kỳ thi dùng cấp tương ứng; tạm nghỉ trừ vào quỹ thời gian', () => {
    const g = goal({ target: { kind: 'exam', exam: 'tea' } });
    expect(targetLevel(g)).toBe('a1');
    const full = planner.checkFeasibility(g, ctx());
    const paused = planner.checkFeasibility(
      g,
      ctx({ pauses: [{ from: '2027-02-01', to: '2027-02-28', reason: 'travel' }] }),
    );
    expect(full.hoursAvailable - paused.hoursAvailable).toBe(28);
  });
});

describe('15.4 sinh lộ trình', () => {
  it('ném PlannerError kèm báo cáo khi không khả thi', () => {
    const g = goal({ deadline: { kind: 'months', months: 1 } });
    expect(() => planner.generatePlan(g, ctx())).toThrow(PlannerError);
    try {
      planner.generatePlan(g, ctx());
    } catch (e) {
      const kinds = (e as PlannerError).report?.options.map((o) => o.kind);
      // 1 tháng × 90 phút/ngày vẫn không đủ 180 giờ nên không có phương án tăng phút.
      expect(kinds).toEqual(['extend-deadline', 'lower-target']);
    }
  });

  it('chia tuần liền nhau, rải đều tới hạn, không tuần nào vượt quỹ thời gian', () => {
    const g = goal();
    const plan = planner.generatePlan(g, ctx());
    const deadline = addMonths(TODAY, 12);
    expect(plan.start).toBe(TODAY);
    expect(plan.end < deadline).toBe(true);
    plan.weeks.forEach((w, i) => {
      expect(w.index).toBe(i);
      if (i > 0) expect(w.start).toBe(addDays(plan.weeks[i - 1]!.end, 1));
      expect(w.plannedMinutes).toBeLessThanOrEqual(60 * 7 + 1);
      expect(w.checkpoint.date).toBe(w.end);
    });
    const total = plan.weeks.reduce((a, w) => a + w.plannedMinutes, 0);
    expect(Math.abs(total - 180 * 60)).toBeLessThan(plan.weeks.length);
    // Unit theo đúng thứ tự, A0 trước A1.
    const order = plan.weeks.flatMap((w) => w.units).filter((u, i, a) => a.indexOf(u) === i);
    expect(order.slice(0, 7)).toEqual([
      'a0-01',
      'a0-02',
      'a0-03',
      'a0-04',
      'a0-05',
      'a0-06',
      'a1-01',
    ]);
    expect(plan.weeks.some((w) => w.contentMissing)).toBe(true);
    expect(plan.weeks[0]!.skillWeights).toEqual(PRIORITY_WEIGHTS.balanced);
  });

  it('có mốc đạt cấp, thi thử theo cấp có kỳ thi, hạn mục tiêu và ngày thi', () => {
    const g = goal({ target: { kind: 'exam', exam: 'tea', examDate: '2027-12-20' } });
    const plan = planner.generatePlan(g, ctx());
    const kinds = plan.milestones.map((m) => `${m.kind}:${m.level}`);
    expect(kinds).toContain('level-reached:a0');
    expect(kinds).toContain('level-reached:a1');
    expect(kinds).toContain('mock-exam:a1');
    expect(kinds).not.toContain('mock-exam:a0');
    expect(kinds).toContain('goal:a1');
    expect(kinds).toContain('exam:a1');
    const dates = plan.milestones.map((m) => m.date);
    expect([...dates].sort()).toEqual(dates);
    const a0 = plan.milestones.find((m) => m.kind === 'level-reached' && m.level === 'a0')!;
    const a1 = plan.milestones.find((m) => m.kind === 'level-reached' && m.level === 'a1')!;
    expect(a0.date < a1.date).toBe(true);
  });

  it('không bao giờ sinh lộ trình mà quỹ thời gian không đủ (quét nhiều tổ hợp)', () => {
    const mins: MinutesPerDay[] = [15, 30, 45, 60, 90];
    for (const m of mins)
      for (const d of [2, 4, 7])
        for (const months of [1, 3, 6, 12] as const)
          for (const to of ['a1', 'a2', 'b1'] as Level[]) {
            const g = goal({
              target: { kind: 'level', level: to },
              deadline: { kind: 'months', months },
              budget: { daysPerWeek: d, minutesPerDay: m, weekdays: [] },
            });
            const rep = planner.checkFeasibility(g, ctx());
            if (!rep.feasible) {
              expect(() => planner.generatePlan(g, ctx())).toThrow(PlannerError);
              continue;
            }
            const plan = planner.generatePlan(g, ctx());
            for (const w of plan.weeks) expect(w.plannedMinutes).toBeLessThanOrEqual(m * d + 1);
          }
  });

  it('bỏ Unit đã học khi sinh lại; giữ id, tăng revision', () => {
    const g = goal();
    const plan = planner.generatePlan(g, ctx());
    const c2 = ctx({ completedUnits: ['a0-01', 'a0-02'], today: '2027-02-01' });
    const next = planner.regenerate(plan, { ...g, budget: { ...g.budget, minutesPerDay: 90 } }, c2);
    expect(next.id).toBe(plan.id);
    expect(next.revision).toBe(plan.revision + 1);
    expect(next.start).toBe('2027-02-01');
    expect(next.weeks.flatMap((w) => w.units)).not.toContain('a0-01');
  });
});

describe('15.4 buổi học hằng ngày', () => {
  const g = goal({ budget: { daysPerWeek: 7, minutesPerDay: 30, weekdays: [] } });
  const plan = planner.generatePlan(g, ctx());

  it('vừa khít số phút, thứ tự ôn tập → bài mới → kỹ năng → trò chơi', () => {
    const s = planner.buildDailySession(plan, g, '2027-01-05', sctx({ dueCards: 40 }));
    expect(s.minutes).toBe(30);
    expect(s.blocks.reduce((a, b) => a + b.minutes, 0)).toBe(30);
    expect(s.blocks.map((b) => b.kind)).toEqual(['review', 'new-unit', 'skill', 'game']);
    expect(s.blocks[0]!.minutes).toBe(8); // 40 thẻ × 12 giây
    expect(s.blocks[1]!.ref).toEqual({ unitId: 'a0-01', part: 'goals' });
  });

  it('ôn tập đến hạn luôn trước bài mới nhưng không chiếm hết buổi khi còn bài mới', () => {
    const s = planner.buildDailySession(plan, g, '2027-01-05', sctx({ dueCards: 500 }));
    expect(s.blocks[0]!.kind).toBe('review');
    expect(s.blocks[0]!.minutes).toBe(21);
    expect(s.blocks.some((b) => b.kind === 'new-unit')).toBe(true);
    expect(s.minutes).toBe(30);
  });

  it('dùng thời gian trung bình thật khi đủ mẫu', () => {
    const c = sctx({
      dueCards: 20,
      estimates: { ...DEFAULT_ESTIMATES, reviewCard: { avgSec: 30, samples: 10 } },
    });
    expect(planner.buildDailySession(plan, g, '2027-01-05', c).blocks[0]!.minutes).toBe(10);
    const few = sctx({
      dueCards: 20,
      estimates: { ...DEFAULT_ESTIMATES, reviewCard: { avgSec: 30, samples: 2 } },
    });
    expect(planner.buildDailySession(plan, g, '2027-01-05', few).blocks[0]!.minutes).toBe(4);
  });

  it('học tiếp Unit đang dở; ngày cuối tuần có bài kiểm tra ngắn', () => {
    const w = plan.weeks[0]!;
    const s = planner.buildDailySession(
      plan,
      g,
      w.checkpoint.date,
      sctx({ current: { unitId: 'a0-02', nextPart: 'grammar' } }),
    );
    expect(s.blocks.find((b) => b.kind === 'new-unit')!.ref).toEqual({
      unitId: 'a0-02',
      part: 'grammar',
    });
    const cp = s.blocks.find((b) => b.kind === 'checkpoint');
    expect(cp?.ref?.testId).toBe(w.checkpoint.id);
    expect(s.minutes).toBe(30);
  });

  it('kỹ năng ưu tiên theo lựa chọn của người học', () => {
    const g2 = { ...g, priority: 'speaking-listening' as const };
    const p2 = planner.generatePlan(g2, ctx());
    const s = planner.buildDailySession(p2, g2, '2027-01-05', sctx());
    expect(s.blocks.find((b) => b.kind === 'skill')!.skill).toBe('listening');
  });
});

describe('15.5 tự điều chỉnh', () => {
  const g = goal({ budget: { daysPerWeek: 7, minutesPerDay: 30, weekdays: [] } });
  const plan = planner.generatePlan(g, ctx());
  const w0 = plan.weeks[0]!;

  it('chậm: dồn phần thiếu sang các tuần sau, không quá 25% mỗi tuần', () => {
    const out = planner.reviewWeek(
      plan,
      g,
      { weekIndex: 0, completedUnits: [], minutes: 20, newWords: 0, checkpointScores: {} },
      ctx({ today: addDays(w0.end, 1) }),
    );
    expect(out.review.pace).toBe('behind');
    expect(out.plan.revision).toBe(plan.revision + 1);
    expect(out.carriedMinutes).toBeGreaterThan(0);
    out.plan.weeks.forEach((w, i) => {
      const base = plan.weeks[i]!.plannedMinutes;
      expect(w.carriedOver.minutes).toBeLessThanOrEqual(Math.ceil(MAX_CARRY_RATIO * base) + 1);
      expect(w.plannedMinutes - base).toBe(w.carriedOver.minutes);
    });
    expect(out.plan.weeks[1]!.carriedOver.minutes).toBeGreaterThan(0);
  });

  it('không dồn hết trong 25%/tuần nhưng còn đủ quỹ thời gian → rải lại phần còn lại', () => {
    const g2 = goal({
      deadline: { kind: 'months', months: 3 },
      target: { kind: 'level', level: 'a0' },
      budget: { daysPerWeek: 7, minutesPerDay: 45, weekdays: [] },
    });
    const p = planner.generatePlan(g2, ctx());
    const wk = p.weeks.at(-3)!;
    // Các Unit đã kết thúc trước tuần này coi như học đúng kế hoạch.
    const before = p.weeks.slice(0, wk.index).flatMap((w) => w.units);
    const doneBefore = before.filter((u) => !wk.units.includes(u));
    const out = planner.reviewWeek(
      p,
      g2,
      { weekIndex: wk.index, completedUnits: [], minutes: 0, newWords: 0, checkpointScores: {} },
      ctx({
        today: addDays(wk.end, 1),
        completedUnits: doneBefore,
        // Unit kéo dài qua tuần này đã học được một nửa.
        partialUnits: Object.fromEntries(wk.units.map((u) => [u, 0.5])),
      }),
    );
    expect(out.review.pace).toBe('behind');
    expect(out.uncarriedMinutes).toBeGreaterThan(0);
    expect(out.suggestions).toEqual([]);
    expect(out.plan.start).toBe(addDays(wk.end, 1));
    for (const w of out.plan.weeks) expect(w.plannedMinutes).toBeLessThanOrEqual(45 * 7 + 1);
  });

  it('chậm tới mức không kịp hạn → đề xuất phương án như 15.3', () => {
    // 30 giờ A0 với 30 phút/ngày cần đúng 60 ngày; hạn 62 ngày.
    const g2 = goal({
      deadline: { kind: 'date', date: addDays(TODAY, 62) },
      target: { kind: 'level', level: 'a0' },
      budget: { daysPerWeek: 7, minutesPerDay: 30, weekdays: [] },
    });
    const p = planner.generatePlan(g2, ctx());
    const wk = p.weeks[1]!;
    const out = planner.reviewWeek(
      p,
      g2,
      { weekIndex: wk.index, completedUnits: [], minutes: 0, newWords: 0, checkpointScores: {} },
      ctx({ today: addDays(wk.end, 1) }),
    );
    expect(out.review.pace).toBe('behind');
    const kinds = out.suggestions.map((x) => x.kind);
    expect(kinds).toContain('extend-deadline');
    expect(kinds).toContain('increase-minutes');
  });

  it('nhanh: đề xuất rút ngắn thời hạn hoặc nâng mục tiêu', () => {
    const done = ['a0-01', 'a0-02', 'a0-03', 'a0-04', 'a0-05', 'a0-06'];
    const out = planner.reviewWeek(
      plan,
      g,
      { weekIndex: 0, completedUnits: done, minutes: 400, newWords: 120, checkpointScores: {} },
      ctx({ today: addDays(w0.end, 1), completedUnits: done }),
    );
    expect(out.review.pace).toBe('ahead');
    expect(out.suggestions.some((s) => s.kind === 'shorten-deadline')).toBe(true);
  });

  it('điểm kỹ năng thấp → tăng tỉ lệ kỹ năng đó ở tuần sau', () => {
    const out = planner.reviewWeek(
      plan,
      g,
      {
        weekIndex: 0,
        completedUnits: w0.units,
        minutes: w0.plannedMinutes,
        newWords: 20,
        checkpointScores: { listening: 40, reading: 90 },
      },
      ctx({ today: addDays(w0.end, 1), completedUnits: w0.units }),
    );
    expect(out.review.weakSkills).toEqual(['listening']);
    const before = plan.weeks[1]!.skillWeights;
    const after = out.plan.weeks[1]!.skillWeights;
    expect(after.listening).toBeGreaterThan(before.listening);
    expect(Object.values(after).reduce((a, b) => a + b, 0)).toBeCloseTo(1);
    expect(out.plan.weeks[2]!.skillWeights).toEqual(plan.weeks[2]!.skillWeights);
  });

  it('tạm nghỉ: dời phần còn lại, tuần nghỉ không có bài, ngày nghỉ chỉ gợi ý ôn nhẹ', () => {
    const from = plan.weeks[2]!.start;
    const p2 = planner.pause(plan, { from, to: addDays(from, 9), reason: 'travel' }, ctx());
    expect(p2.weeks).toHaveLength(plan.weeks.length + 2);
    expect(p2.weeks[2]!.paused && p2.weeks[3]!.paused).toBe(true);
    expect(p2.weeks[4]!.units).toEqual(plan.weeks[2]!.units);
    expect(p2.weeks[4]!.start).toBe(addDays(plan.weeks[2]!.start, 14));
    expect(p2.end).toBe(addDays(plan.end, 14));
    const goalM = (p: typeof plan) => p.milestones.find((m) => m.kind === 'goal')!.date;
    expect(goalM(p2)).toBe(goalM(plan));
    p2.weeks.forEach((w, i) => expect(w.index).toBe(i));
    const s = planner.buildDailySession(p2, g, addDays(from, 1), sctx({ dueCards: 10 }));
    expect(s.blocks.map((b) => b.kind)).toEqual(['review']);
    expect(planner.buildDailySession(p2, g, addDays(from, 1), sctx()).blocks).toEqual([]);
  });
});
