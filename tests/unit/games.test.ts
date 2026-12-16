import { describe, expect, it } from 'vitest';
import type { Unit } from '../../content/schema';
import a001 from '../../content/a0/01-alfavit/unit.json';
import a002 from '../../content/a0/02-syr-mir-mjod/unit.json';
import {
  clock,
  eligible,
  gameScore,
  isBetter,
  learnedWords,
  matchRounds,
  pickWords,
  rng,
  updateWeak,
  type GameWord,
} from '../../src/lib/games';
import { countVowels } from '../../src/lib/russian';
import { emptyUnitProgress } from '../../src/lib/progress';

const units = [a001, a002] as unknown as Unit[];
const done = (id: string, passed = false) => ({
  ...emptyUnitProgress(id, 'a0'),
  passed,
  done: passed ? [] : (['vocab'] as const).slice(),
});

describe('learnedWords', () => {
  it('chỉ lấy từ của Unit đã học phần Từ mới hoặc đã qua', () => {
    expect(learnedWords(units, [])).toEqual([]);
    const w = learnedWords(units, [done('a0-01')]);
    expect(w.length).toBe(units[0]!.vocab.length);
    expect(new Set(w.map((x) => x.unitId))).toEqual(new Set(['a0-01']));
    const both = learnedWords(units, [done('a0-01'), done('a0-02', true)]);
    expect(both.length).toBeGreaterThan(w.length);
  });
});

describe('eligible', () => {
  const words = learnedWords(units, [done('a0-01'), done('a0-02')]);
  it('Săn trọng âm: từ đơn ≥ 2 âm tiết, không có ё, theo độ khó', () => {
    const easy = eligible(words, 'stress', 'easy');
    expect(easy.length).toBeGreaterThan(4);
    expect(easy.every((w) => countVowels(w.ru) === 2 && !/ё/.test(w.ru))).toBe(true);
    expect(eligible(words, 'stress', 'hard').every((w) => countVowels(w.ru) >= 3)).toBe(true);
  });
  it('Nghe và gõ dễ: từ đơn ngắn', () => {
    expect(eligible(words, 'listen', 'easy').every((w) => !w.ru.includes(' '))).toBe(true);
  });
  it('Ghép cặp dễ: chỉ 2 Unit gần nhất', () => {
    expect(eligible(words, 'match', 'easy').length).toBe(words.length);
  });
});

describe('chọn từ', () => {
  const pool: GameWord[] = Array.from({ length: 10 }, (_, i) => ({
    id: `w${i}`,
    ru: `сло́во${i}`,
    vi: `nghĩa ${i % 8}`,
    unitId: 'a0-01',
    level: 'a0',
  }));
  it('ưu tiên từ hay sai và luôn đủ số lượng', () => {
    const r = rng(1);
    const p = pickWords(pool, 4, r, ['w7', 'w9']);
    expect(
      p
        .slice(0, 2)
        .map((x) => x.id)
        .sort(),
    ).toEqual(['w7', 'w9']);
    expect(pickWords(pool.slice(0, 3), 7, r)).toHaveLength(7);
  });
  it('mỗi vòng ghép cặp không có hai từ cùng nghĩa', () => {
    for (const round of matchRounds(pool, 6, 3, rng(3))) {
      expect(round.length).toBeLessThanOrEqual(6);
      expect(new Set(round.map((w) => w.vi)).size).toBe(round.length);
    }
  });
  it('rng có hạt giống cho kết quả lặp lại', () => {
    expect(pickWords(pool, 5, rng(42))).toEqual(pickWords(pool, 5, rng(42)));
  });
});

describe('điểm và kỷ lục', () => {
  it('gameScore', () => {
    expect(gameScore(8, 10)).toEqual({ percent: 80, xp: 21 });
    expect(gameScore(0, 0)).toEqual({ percent: 0, xp: 0 });
  });
  it('isBetter: điểm cao hơn, hoặc cùng điểm mà nhanh hơn', () => {
    expect(isBetter(undefined, { percent: 10, at: 0 })).toBe(true);
    expect(isBetter({ percent: 90, at: 0 }, { percent: 80, at: 0 })).toBe(false);
    expect(isBetter({ percent: 90, seconds: 50, at: 0 }, { percent: 90, seconds: 40, at: 0 })).toBe(
      true,
    );
    expect(isBetter({ percent: 90, seconds: 30, at: 0 }, { percent: 90, seconds: 40, at: 0 })).toBe(
      false,
    );
  });
  it('updateWeak: thêm từ sai lên đầu, bỏ từ đã đúng', () => {
    expect(updateWeak(['a', 'b'], ['c'], ['a'])).toEqual(['c', 'b']);
  });
  it('clock', () => expect(clock(75)).toBe('1:15'));
});
