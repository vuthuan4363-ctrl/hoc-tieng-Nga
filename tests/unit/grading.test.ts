import { describe, expect, it } from 'vitest';
import { endingDiff, gradeChoices, gradeOrder, gradeText } from '../../src/lib/grading';
import { normalizeAnswer, stripVietnamese } from '../../src/lib/normalize';

describe('normalizeAnswer', () => {
  it('bỏ trọng âm, hoa/thường, dấu câu, gộp ё', () => {
    expect(normalizeAnswer('  Меня́ зову́т   Минь! ')).toBe('меня зовут минь');
    expect(normalizeAnswer('Всё хорошо́.')).toBe('все хорошо');
    expect(normalizeAnswer('Всё', { keepYo: true })).toBe('всё');
  });
  it('bỏ dấu tiếng Việt để tìm kiếm', () => {
    expect(stripVietnamese('Sinh viên đại học')).toBe('Sinh vien dai hoc');
  });
});

describe('gradeText', () => {
  it('chấp nhận nhiều đáp án đúng', () => {
    const answers = ['Меня́ зову́т Минь.', 'Я Минь.'];
    expect(gradeText('я минь', answers).verdict).toBe('correct');
    expect(gradeText('Меня зовут Минь', answers).verdict).toBe('correct');
  });

  it('đúng nhưng báo thiếu ё', () => {
    const g = gradeText('Все хорошо', ['Всё хорошо́.']);
    expect(g.correct).toBe(true);
    expect(g.feedback[0]?.kind).toBe('yo');
  });

  it('không có ghi chú ё khi viết đủ', () => {
    expect(gradeText('Всё хорошо', ['Всё хорошо́.']).feedback).toEqual([]);
  });

  it('chỉ ra sai đuôi', () => {
    const g = gradeText('студента', ['студе́нтка']);
    expect(g.correct).toBe(false);
    expect(g.feedback[0]?.kind).toBe('ending');
    expect(g.feedback[0]?.message).toContain('-а');
    expect(g.feedback[0]?.message).toContain('-ка');
  });

  it('sai đuôi trong câu nhiều từ', () => {
    const g = gradeText('Она студент', ['Она́ студе́нтка.']);
    expect(g.correct).toBe(false);
    expect(g.feedback.some((f) => f.kind === 'ending')).toBe(true);
    expect(g.wrongWords).toEqual(['студент']);
  });

  it('bẫy có giải thích riêng', () => {
    const g = gradeText('Я есть студент', ['Я студе́нт.'], {
      traps: [{ answer: 'Я есть студе́нт.', explain: 'Không dùng есть làm "là".' }],
    });
    expect(g.feedback[0]).toEqual({ kind: 'trap', message: 'Không dùng есть làm "là".' });
  });

  it('báo sai trật tự', () => {
    const g = gradeText('зовут меня Минь', ['Меня́ зову́т Минь.']);
    expect(g.feedback[0]?.kind).toBe('order');
  });

  it('báo thiếu và thừa từ', () => {
    const g = gradeText('Меня Минь', ['Меня́ зову́т Минь.']);
    expect(g.feedback.some((f) => f.kind === 'missing' && f.message.includes('зовут'))).toBe(true);
  });

  it('lỗi chính tả nhẹ chỉ được chấp nhận khi bật typoTolerance', () => {
    const answers = ['Здра́вствуйте, меня́ зову́т Минь.'];
    expect(gradeText('Здраствуйте, меня зовут Минь', answers).correct).toBe(false);
    const g = gradeText('Здраствуйте, меня зовут Минь', answers, { typoTolerance: true });
    expect(g.verdict).toBe('almost');
    expect(g.feedback[0]?.kind).toBe('typo');
  });

  it('không coi sai đuôi là lỗi chính tả', () => {
    const g = gradeText('Он преподавателя', ['Он преподава́тель.'], { typoTolerance: true });
    expect(g.correct).toBe(false);
  });

  it('câu trả lời rỗng', () => {
    expect(gradeText('  ', ['да']).feedback[0]?.kind).toBe('empty');
  });
});

describe('endingDiff', () => {
  it('nhận ra đuôi khác', () => {
    expect(endingDiff('москва', 'москве')).toEqual({ given: 'а', expected: 'е' });
    expect(endingDiff('кот', 'собака')).toBeNull();
  });
});

describe('gradeChoices / gradeOrder', () => {
  it('trắc nghiệm nhiều đáp án', () => {
    expect(gradeChoices([0, 2], [2, 0])).toBe(true);
    expect(gradeChoices([0], [0, 2])).toBe(false);
    expect(gradeChoices([0, 1, 2], [0, 2])).toBe(false);
  });
  it('sắp xếp', () => {
    expect(gradeOrder([0, 1, 2], [0, 1, 2])).toBe(true);
    expect(gradeOrder([1, 0, 2], [0, 1, 2])).toBe(false);
  });
});
