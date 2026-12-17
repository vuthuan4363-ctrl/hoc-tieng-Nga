import { describe, expect, it } from 'vitest';
import { applyOption, checkpointKey, suggestedFromLevel } from '../../src/lib/plan-state';
import type { Goal, PlannerState } from '../../src/lib/planner/types';

const goal: Goal = {
  id: 'g1',
  fromLevel: 'a0',
  target: { kind: 'level', level: 'a2' },
  deadline: { kind: 'months', months: 3 },
  budget: { daysPerWeek: 3, minutesPerDay: 15, weekdays: [] },
  priority: 'balanced',
  createdAt: 0,
};

describe('applyOption', () => {
  it('kéo dài thời hạn → chuyển sang ngày cụ thể', () => {
    const g = applyOption(goal, { kind: 'extend-deadline', deadline: '2027-12-01', weeks: 50 });
    expect(g.deadline).toEqual({ kind: 'date', date: '2027-12-01' });
    expect(g.budget).toEqual(goal.budget);
  });
  it('tăng quỹ thời gian giữ nguyên các thứ trong tuần', () => {
    const g = applyOption(goal, { kind: 'increase-minutes', minutesPerDay: 60, daysPerWeek: 6 });
    expect(g.budget).toEqual({ daysPerWeek: 6, minutesPerDay: 60, weekdays: [] });
  });
  it('hạ mục tiêu → luôn là mục tiêu theo cấp', () => {
    const g = applyOption(
      { ...goal, target: { kind: 'exam', exam: 'torfl-1' } },
      { kind: 'lower-target', level: 'a1' },
    );
    expect(g.target).toEqual({ kind: 'level', level: 'a1' });
  });
});

describe('suggestedFromLevel', () => {
  const empty = { events: [] } as unknown as PlannerState;
  it('chưa có gì → A0', () => expect(suggestedFromLevel(empty, [])).toBe('a0'));
  it('ưu tiên kết quả test xếp lớp', () => {
    const st = {
      events: [],
      profile: { purposes: [], placement: { overall: { level: 'a2' } } },
    } as unknown as PlannerState;
    expect(suggestedFromLevel(st, [])).toBe('a2');
  });
});

it('checkpointKey gắn với lộ trình và tuần', () => {
  expect(checkpointKey('p1', 3)).toBe('checkpoint:p1:3');
});
