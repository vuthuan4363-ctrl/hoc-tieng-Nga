import { describe, expect, it } from 'vitest';
import { buildTodayQueue, newCard, previewIntervals, Rating, reviewCard } from '../../src/lib/srs';
import type { Mistake } from '../../src/lib/storage/types';

const DAY = 24 * 3600 * 1000;

describe('FSRS', () => {
  it('thẻ mới → ôn Good → hạn lùi về tương lai', () => {
    const now = Date.UTC(2026, 0, 1);
    const c = newCard({ id: 'w:a:ru-vi', kind: 'word', ref: 'a', unitId: null }, now);
    expect(c.fsrs.state).toBe(0);
    const r = reviewCard(c, Rating.Good, now);
    expect(r.fsrs.due).toBeGreaterThan(now);
    expect(r.fsrs.reps).toBe(1);
  });

  it('Easy cho khoảng cách dài hơn Again', () => {
    const now = Date.UTC(2026, 0, 1);
    const c = newCard({ id: 'w:a:ru-vi', kind: 'word', ref: 'a', unitId: null }, now);
    const p = previewIntervals(c, now);
    expect(p[Rating.Easy]).toBeGreaterThan(p[Rating.Again]);
  });

  it('thẻ ôn đều thì khoảng cách tăng dần', () => {
    let now = Date.UTC(2026, 0, 1);
    let c = newCard({ id: 'w:a:ru-vi', kind: 'word', ref: 'a', unitId: null }, now);
    const gaps: number[] = [];
    for (let i = 0; i < 5; i++) {
      c = reviewCard(c, Rating.Good, now);
      gaps.push(c.fsrs.due - now);
      now = c.fsrs.due;
    }
    expect(gaps[4]!).toBeGreaterThan(gaps[1]!);
    expect(gaps[4]!).toBeGreaterThan(DAY);
  });
});

describe('buildTodayQueue', () => {
  const now = Date.UTC(2026, 5, 1);
  const mk = (id: string, state: 0 | 2, due: number, createdAt = 0) => {
    const c = newCard({ id, kind: 'word', ref: id, unitId: null }, createdAt);
    c.fsrs = { ...c.fsrs, state, due };
    return c;
  };
  const mistake = (id: string, fixed = false): Mistake => ({
    id,
    exerciseId: id,
    unitId: 'a1-01',
    source: 'unit',
    grammarPoint: null,
    lastAnswer: 'x',
    expected: 'y',
    explanation: '',
    count: 1,
    firstAt: 0,
    lastAt: now,
    fixed,
  });

  it('gộp thẻ đến hạn, câu sai và từ mới', () => {
    const cards = [
      mk('due-old', 2, now - 3 * DAY),
      mk('due-new', 2, now - DAY),
      mk('future', 2, now + DAY),
      mk('new1', 0, now, 10),
      mk('new2', 0, now, 20),
      mk('new3', 0, now, 30),
    ];
    const q = buildTodayQueue({
      cards,
      mistakes: [mistake('m1'), mistake('m2', true)],
      now,
      newLimit: 2,
    });
    const ids = q.map((x) => (x.kind === 'card' ? x.card.id : `M:${x.mistake.id}`));
    expect(ids).toEqual(['due-old', 'due-new', 'new3', 'new2', 'M:m1']);
  });
});
