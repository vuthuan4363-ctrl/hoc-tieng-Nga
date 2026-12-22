import { describe, expect, it } from 'vitest';
import type { Catalog, DictEntry } from '../../content/schema';
import { nextPart, nextUnit, unitStatuses } from '../../src/lib/course';
import { searchDictionary } from '../../src/lib/search';
import type { UnitProgress } from '../../src/lib/storage/types';

const unit = (id: string, order: number) => ({
  id,
  level: id.slice(0, 2) as 'a1',
  order,
  topics: [],
  art: 'dome' as const,
  titleRu: id,
  titleVi: id,
  minutes: 30,
  vocabCount: 10,
  exerciseCount: 20,
});
const catalog: Catalog = {
  version: 't',
  builtAt: '',
  files: {},
  humanAudio: [],
  levelHours: {
    version: 1,
    estimate: true,
    multiplier: 1,
    sources: ['nguồn thử nghiệm cho unit test'],
    method: 'giá trị giả lập cho unit test',
    hours: { a0: 1, a1: 1, a2: 1, b1: 1, b2: 1, c1: 1, c2: 1 },
  },
  levels: [
    { id: 'a0', title: 'A0', exam: '', canDo: '', vocabTarget: 150, unitsPlanned: 0, units: [] },
    {
      id: 'a1',
      title: 'A1',
      exam: '',
      canDo: '',
      vocabTarget: 780,
      unitsPlanned: 2,
      units: [unit('a1-02', 2), unit('a1-01', 1)],
    },
    {
      id: 'a2',
      title: 'A2',
      exam: '',
      canDo: '',
      vocabTarget: 1300,
      unitsPlanned: 1,
      units: [unit('a2-01', 1)],
    },
  ],
};
const prog = (unitId: string, passed: boolean, done: UnitProgress['done'] = []): UnitProgress => ({
  unitId,
  level: 'a1',
  done,
  practiceBest: null,
  testBest: null,
  passed,
  skippedByTest: false,
  startedAt: 0,
  updatedAt: 0,
});

describe('mở/khoá Unit', () => {
  it('Unit đầu tiên luôn mở, các Unit sau khoá', () => {
    const st = unitStatuses(catalog, []);
    expect(st.get('a1-01')).toBe('open');
    expect(st.get('a1-02')).toBe('locked');
    expect(st.get('a2-01')).toBe('locked');
  });
  it('đạt Unit trước thì mở Unit sau, kể cả sang cấp mới', () => {
    const st = unitStatuses(catalog, [prog('a1-01', true), prog('a1-02', true)]);
    expect(st.get('a2-01')).toBe('open');
    expect(nextUnit(catalog, [prog('a1-01', true)])?.id).toBe('a1-02');
  });
  it('vượt cấp: Unit đang khoá mà đạt bài kiểm tra thì được tính là đã qua', () => {
    const st = unitStatuses(catalog, [prog('a1-02', true)]);
    expect(st.get('a1-01')).toBe('open');
    expect(st.get('a1-02')).toBe('passed');
    expect(st.get('a2-01')).toBe('open');
  });
  it('phần tiếp theo là phần đầu tiên chưa làm', () => {
    expect(nextPart(undefined)).toBe('goals');
    expect(nextPart(prog('a1-01', false, ['goals', 'vocab']))).toBe('dialogue');
  });
});

const e = (id: string, ru: string, vi: string[], keys: string[], viKey: string): DictEntry => ({
  id,
  ru,
  ipa: '',
  vi,
  pos: 'noun',
  examples: [],
  tags: [],
  reviewed: false,
  reviewer: null,
  level: 'a1',
  unit: null,
  keys,
  viKey,
});
const all = [
  e('student', 'студе́нт', ['sinh viên (nam)'], ['студент', 'студента'], 'sinh vien (nam)'),
  e('privet', 'приве́т', ['chào'], ['привет'], 'chao'),
  e('studentka', 'студе́нтка', ['sinh viên (nữ)'], ['студентка'], 'sinh vien (nu)'),
];
const lex = {
  all,
  entries: new Map(all.map((x) => [x.id, x])),
  morph: new Map([['студенту', [{ entry: 'student', lemma: 'студент', tags: ['NOUN', 'datv'] }]]]),
};

describe('tìm từ điển', () => {
  it('tiếng Việt không dấu và có dấu', () => {
    expect(searchDictionary('sinh vien', lex).map((h) => h.entry.id)).toEqual([
      'student',
      'studentka',
    ]);
    expect(searchDictionary('chào', lex)[0]?.entry.id).toBe('privet');
  });
  it('tiếng Nga có/không trọng âm, dạng biến đổi', () => {
    expect(searchDictionary('студе́нт', lex)[0]).toMatchObject({ via: 'exact' });
    expect(searchDictionary('студенту', lex)[0]).toMatchObject({
      via: 'form',
      entry: { id: 'student' },
    });
    expect(searchDictionary('студента', lex)[0]).toMatchObject({ via: 'form' });
    expect(searchDictionary('студ', lex).map((h) => h.entry.id)).toEqual(['student', 'studentka']);
  });
  it('gõ Latin chuyển tự', () => {
    expect(searchDictionary('privet', lex)[0]).toMatchObject({
      via: 'translit',
      entry: { id: 'privet' },
    });
  });
  it('rỗng thì không có kết quả', () => {
    expect(searchDictionary('  ', lex)).toEqual([]);
  });
});
