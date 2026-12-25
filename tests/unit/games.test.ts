import { describe, expect, it } from 'vitest';
import type { Unit } from '../../content/schema';
import a001 from '../../content/a0/01-alfavit/unit.json';
import a002 from '../../content/a0/02-syr-mir-mjod/unit.json';
import a213 from '../../content/a2/13-kuda-ty-idyosh/unit.json';
import a214 from '../../content/a2/14-puteshestvie/unit.json';
import a215 from '../../content/a2/15-pereezd/unit.json';
import a216 from '../../content/a2/16-ko-mne-prishli-gosti/unit.json';
import a217 from '../../content/a2/17-v-metro-i-na-vokzale/unit.json';
import {
  CASE_INFO,
  accusativeNote,
  caseForms,
  caseOptions,
  caseSteps,
  clock,
  eligible,
  gameScore,
  isBetter,
  learnedMotion,
  learnedWords,
  matchRounds,
  motionAnswer,
  motionSentence,
  pickWords,
  rng,
  sameForm,
  updateWeak,
  type GameWord,
} from '../../src/lib/games';
import { countVowels, stripStress } from '../../src/lib/russian';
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

describe('Chuỗi cách', () => {
  const words = learnedWords(units, [done('a0-01'), done('a0-02')]);
  const kot = words.find((w) => w.ru === 'кот')!;
  const mama = words.find((w) => w.ru === 'ма́ма')!;

  it('từ đã học mang theo bảng cách của mục từ', () => {
    expect(caseForms(kot, 'sg')).toEqual(['кот', 'кота́', 'коту́', 'кота́', 'кото́м', 'коте́']);
    expect(caseForms(mama, 'pl')![1]).toBe('мам');
  });

  it('eligible: chỉ danh từ có bảng cách; mức khó cần số nhiều', () => {
    const easy = eligible(words, 'cases', 'easy');
    expect(easy.length).toBeGreaterThanOrEqual(3);
    expect(easy.every((w) => caseForms(w, 'sg'))).toBe(true);
    const hard = eligible(words, 'cases', 'hard');
    expect(hard.every((w) => caseForms(w, 'pl'))).toBe(true);
    const noTable: GameWord = {
      id: 'x',
      ru: 'метро́',
      vi: 'tàu điện ngầm',
      unitId: 'a0-01',
      level: 'a0',
    };
    expect(eligible([noTable], 'cases', 'easy')).toEqual([]);
  });

  it('caseSteps: số ít bỏ cách 1, số nhiều hỏi đủ 6', () => {
    expect(caseSteps('sg')).toEqual([1, 2, 3, 4, 5]);
    expect(caseSteps('pl')).toEqual([0, 1, 2, 3, 4, 5]);
    expect(CASE_INFO.map((c) => c.n)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('caseOptions: có đáp án, các lựa chọn khác nhau khi bỏ trọng âm', () => {
    const forms = caseForms(kot, 'sg')!;
    for (let i = 1; i < 6; i++) {
      const opts = caseOptions(forms, i, rng(i));
      expect(opts.some((o) => sameForm(o, forms[i]!))).toBe(true);
      expect(new Set(opts.map((o) => stripStress(o))).size).toBe(opts.length);
      expect(opts.length).toBe(3);
    }
    // Từ chỉ có hai dạng khác nhau: không bịa thêm lựa chọn.
    const two = ['ночь', 'но́чи', 'но́чи', 'ночь', 'ночь', 'но́чи'];
    expect(caseOptions(two, 1, rng(1))).toHaveLength(2);
  });

  it('sameForm bỏ qua trọng âm, е/ё và hoa/thường', () => {
    expect(sameForm('кота́', 'КОТА')).toBe(true);
    expect(sameForm('сёстры', 'сестры')).toBe(true);
    expect(sameForm('кота́', 'коту́')).toBe(false);
  });

  it('accusativeNote: quy tắc động vật / bất động vật', () => {
    expect(accusativeNote(caseForms(kot, 'sg')!, 'sg')).toMatch(/giống cách 2/);
    expect(accusativeNote(caseForms(mama, 'pl')!, 'pl')).toMatch(/chỉ người/);
    expect(accusativeNote(caseForms(mama, 'sg')!, 'sg')).toBeNull();
    const dom = words.find((w) => w.ru === 'дом')!;
    expect(accusativeNote(caseForms(dom, 'pl')!, 'pl')).toMatch(/chỉ vật/);
  });
});

describe('Động từ chuyển động', () => {
  const motionUnits = [a213, a214, a215, a216, a217] as unknown as Unit[];
  const learned = (id: string) => ({ ...emptyUnitProgress(id, 'a2'), done: ['vocab' as const] });

  it('chỉ lấy tình huống của Unit đã học, câu điền sẵn đáp án, ôn tập trỏ về động từ', () => {
    expect(learnedMotion(motionUnits, [])).toEqual([]);
    const w = learnedMotion(motionUnits, [learned('a2-13')]);
    expect(w.length).toBe(motionUnits[0]!.motion!.length);
    for (const x of w) {
      expect(x.unitId).toBe('a2-13');
      expect(x.ru).not.toContain('[[0]]');
      expect(x.ru).toContain(motionAnswer(x.motion!));
      expect(x.entryId).toBe(x.motion!.verb);
    }
  });

  it('mỗi tình huống có đúng một đáp án; câu điền sẵn thay đúng chỗ trống', () => {
    for (const u of motionUnits)
      for (const m of u.motion!) {
        expect(m.options.filter((o) => o.correct)).toHaveLength(1);
        expect(motionSentence(m)).toBe(m.text.replace('[[0]]', motionAnswer(m)));
      }
  });

  it('lọc theo độ khó: dễ ⊂ vừa ⊂ khó, và không lẫn từ thường', () => {
    const all = [
      ...learnedWords(motionUnits, ['a2-13', 'a2-14', 'a2-15', 'a2-16', 'a2-17'].map(learned)),
      ...learnedMotion(motionUnits, ['a2-13', 'a2-14', 'a2-15', 'a2-16', 'a2-17'].map(learned)),
    ];
    const easy = eligible(all, 'motion', 'easy');
    const medium = eligible(all, 'motion', 'medium');
    const hard = eligible(all, 'motion', 'hard');
    expect(easy.every((w) => w.motion!.difficulty === 1)).toBe(true);
    expect(medium.every((w) => w.motion!.difficulty <= 2)).toBe(true);
    expect(easy.length).toBeLessThan(medium.length);
    expect(medium.length).toBeLessThan(hard.length);
    expect(hard.length).toBe(54);
    expect(easy.length).toBeGreaterThanOrEqual(6);
    // Trò khác không nhận tình huống làm «từ».
    expect(eligible(all, 'match', 'hard').some((w) => w.motion)).toBe(false);
  });
});
