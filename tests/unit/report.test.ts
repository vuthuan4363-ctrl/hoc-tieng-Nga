import { describe, expect, it } from 'vitest';
import { addToDay, emptyDay } from '../../src/lib/activity';
import { emptyUnitProgress } from '../../src/lib/progress';
import { buildWeekReport, skillOfExercise, weekTotals } from '../../src/lib/report';
import { newCard } from '../../src/lib/srs';
import type { DayActivity, Mistake } from '../../src/lib/storage/types';

const day = (d: string, delta: Partial<Omit<DayActivity, 'day'>>) => addToDay(emptyDay(d), delta);
const WEEK = '2026-12-14'; // thứ Hai
const at = (d: string, h = 12) => {
  const [y, m, dd] = d.split('-').map(Number) as [number, number, number];
  return new Date(y, m - 1, dd, h).getTime();
};

const mistake = (id: string, point: string | null, lastAt: number, fixed = false): Mistake => ({
  id,
  exerciseId: id,
  unitId: 'a1-03',
  source: 'unit',
  grammarPoint: point,
  lastAnswer: 'x',
  expected: 'y',
  explanation: '',
  count: 2,
  firstAt: lastAt,
  lastAt,
  fixed,
});

describe('báo cáo tuần', () => {
  it('cộng dồn điểm theo kỹ năng trong một ngày', () => {
    let a = day('2026-12-14', { skills: { grammar: [1, 1] } });
    a = addToDay(a, { skills: { grammar: [0, 1], listening: [0.5, 1] } });
    expect(a.skills).toEqual({ grammar: [1, 2], listening: [0.5, 1] });
    // Dữ liệu cũ không có trường skills vẫn cộng bình thường.
    expect(addToDay(emptyDay('2026-12-14'), { xp: 5 }).skills).toBeUndefined();
  });

  it('suy kỹ năng từ dạng bài tập', () => {
    expect(skillOfExercise({ type: 'dictation' })).toBe('listening');
    expect(skillOfExercise({ type: 'stress' })).toBe('pronunciation');
    expect(skillOfExercise({ type: 'reading-tf' })).toBe('reading');
    expect(skillOfExercise({ type: 'translate' })).toBe('writing');
    expect(skillOfExercise({ type: 'mcq' })).toBe('vocabulary');
    expect(skillOfExercise({ type: 'mcq', grammarPoint: 'a1-03.g.x' })).toBe('grammar');
    expect(skillOfExercise({ type: 'inflect' })).toBe('grammar');
  });

  it('chỉ tính 7 ngày từ thứ Hai đến Chủ nhật', () => {
    const t = weekTotals(
      [
        day('2026-12-13', { seconds: 600, xp: 10 }), // Chủ nhật tuần trước
        day('2026-12-14', { seconds: 900, xp: 20, exercises: 4, skills: { grammar: [3, 4] } }),
        day('2026-12-20', { seconds: 30, xp: 0 }), // dưới 60 giây, không XP: không tính ngày học
        day('2026-12-21', { seconds: 600, xp: 10 }), // thứ Hai tuần sau
      ],
      WEEK,
    );
    expect(t).toMatchObject({ minutes: 16, activeDays: 1, xp: 20, exercises: 4 });
    expect(t.skills.grammar).toEqual({ accuracy: 0.75, count: 4 });
    expect(t.accuracy).toBe(0.75);
    expect(weekTotals([], WEEK).accuracy).toBeNull();
  });

  it('tổng hợp Unit đạt, lỗi ngữ pháp, so với tuần trước và gợi ý', () => {
    const passed = {
      ...emptyUnitProgress('a1-03', 'a1'),
      passed: true,
      passedAt: at('2026-12-16'),
    };
    const old = { ...emptyUnitProgress('a1-02', 'a1'), passed: true, passedAt: at('2026-12-08') };
    // Dữ liệu cũ không có passedAt: dùng updatedAt.
    const legacy = {
      ...emptyUnitProgress('a1-04', 'a1'),
      passed: true,
      updatedAt: at('2026-12-19'),
    };
    const known = newCard(
      { id: 'w:a:ru-vi', kind: 'word', ref: 'a', unitId: null, direction: 'ru-vi' },
      0,
    );
    known.fsrs.state = 2;
    const r = buildWeekReport({
      week: WEEK,
      activity: [
        day('2026-12-08', { seconds: 3000, xp: 50 }),
        day('2026-12-15', {
          seconds: 1200,
          xp: 40,
          skills: { listening: [2, 6], grammar: [5, 5] },
        }),
      ],
      units: [passed, old, legacy],
      cards: [known],
      mistakes: [
        mistake('a1-03.p01', 'a1-03.g.adj', at('2026-12-15')),
        mistake('a1-03.p02', 'a1-03.g.adj', at('2026-12-16'), true),
        mistake('a1-03.p03', 'a1-03.g.gen', at('2026-12-17')),
        mistake('a1-03.p04', 'a1-03.g.adj', at('2026-12-01')), // tuần khác
        mistake('a1-03.p05', null, at('2026-12-15')),
      ],
      goalMinutes: 140,
      nextWeekUnits: ['a1-05'],
      grammarTitle: (id) => (id === 'a1-03.g.adj' ? 'Tính từ hợp giống' : undefined),
    });
    expect(r.end).toBe('2026-12-20');
    expect(r.daily.map((d) => d.minutes)).toEqual([0, 20, 0, 0, 0, 0, 0]);
    expect(r.unitsPassed).toEqual(['a1-03', 'a1-04']);
    expect(r.wordsKnownNow).toBe(1);
    expect(r.previous.minutes).toBe(50);
    expect(r.grammarMistakes).toEqual([
      { point: 'a1-03.g.adj', count: 2, unfixed: 1 },
      { point: 'a1-03.g.gen', count: 1, unfixed: 1 },
    ]);
    expect(r.suggestions).toHaveLength(4);
    expect(r.suggestions[0]).toContain('20/140 phút');
    expect(r.suggestions[1]).toContain('Nghe đúng 33%');
    expect(r.suggestions[2]).toContain('«Tính từ hợp giống»');
    expect(r.suggestions[3]).toContain('A1-05');
  });

  it('tuần không học: gợi ý bắt đầu nhẹ nhàng', () => {
    const r = buildWeekReport({
      week: WEEK,
      activity: [],
      units: [],
      cards: [],
      mistakes: [],
      goalMinutes: 140,
    });
    expect(r.suggestions).toEqual([expect.stringContaining('chưa có buổi học nào')]);
  });
});
