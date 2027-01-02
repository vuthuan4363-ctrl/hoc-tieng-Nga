import { describe, expect, it } from 'vitest';
import { naturalDictation, naturalExercises } from '../../src/lib/natural';
import { naturalLock } from '../../src/lib/naturalLock';
import type { NaturalListening, Unit } from '../../content/schema';
import type { StoredCard } from '../../src/lib/storage/types';

const fsrs = (reps: number): StoredCard['fsrs'] => ({
  due: 0,
  stability: 0,
  difficulty: 0,
  elapsed_days: 0,
  scheduled_days: 0,
  learning_steps: 0,
  reps,
  lapses: 0,
  state: reps ? 2 : 0,
  last_review: reps ? 1 : null,
});
const card = (unitId: string, reps: number, kind: StoredCard['kind'] = 'word') => ({
  kind,
  unitId,
  fsrs: fsrs(reps),
  suspended: false,
});
const prog = (done: string[], passed = false) =>
  ({ done, passed, skippedByTest: false }) as Parameters<typeof naturalLock>[1];

describe('naturalLock', () => {
  it('khoá khi chưa học xong «Từ mới»', () => {
    expect(naturalLock('b1-01', prog([]), []).open).toBe(false);
    expect(naturalLock('b1-01', undefined, []).open).toBe(false);
  });
  it('khoá khi còn thẻ từ của Unit chưa ôn lần nào', () => {
    const L = naturalLock('b1-01', prog(['vocab']), [card('b1-01', 1), card('b1-01', 0)]);
    expect(L).toMatchObject({ open: false, vocabDone: true, cards: 2, reviewed: 1 });
  });
  it('mở khi đã học từ và ôn mọi thẻ của Unit; thẻ Unit khác, thẻ bài tập không tính', () => {
    const cards = [
      card('b1-01', 1),
      card('b1-01', 3),
      card('b1-02', 0),
      card('b1-01', 0, 'exercise'),
    ];
    expect(naturalLock('b1-01', prog(['vocab']), cards).open).toBe(true);
  });
  it('mở khi Unit đã đạt (kể cả nhờ test vượt cấp)', () => {
    expect(naturalLock('b1-01', prog([], true), [card('b1-01', 0)]).open).toBe(true);
    expect(naturalLock('b1-01', { done: [], passed: false, skippedByTest: true }, []).open).toBe(
      true,
    );
  });
});

const nat: NaturalListening = {
  title: 't',
  intro: 'i',
  speakers: [
    { id: 'a', name: 'А́ня', role: 'r', voice: 'xenia' },
    { id: 'b', name: 'Ле́на', role: 'r', voice: 'baya' },
  ],
  lines: [],
  reductions: [{ spoken: 'щас', standard: 'сейча́с' }],
  exercises: [],
  dictation: { say: 'Я щас приду́.', answers: ['Я сейча́с приду́.'], explain: 'e' },
  reviewed: false,
  reviewer: null,
};

describe('naturalDictation', () => {
  it('nghe bản «nói» bằng giọng đọc nhanh, chấm theo dạng chuẩn', () => {
    const ex = naturalDictation('b1-01', nat);
    expect(ex).toMatchObject({
      id: 'b1-01.nat.d',
      type: 'dictation',
      audio: { ru: 'Я щас приду́.', voice: 'xenia-fast' },
      answers: ['Я сейча́с приду́.'],
    });
  });
  it('Unit không có phần này thì không có bài tập', () => {
    expect(naturalExercises({ id: 'a1-01', listening: {} as Unit['listening'] })).toEqual([]);
  });
});
