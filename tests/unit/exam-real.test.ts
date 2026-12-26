import { describe, expect, it } from 'vitest';
import type { Exercise } from '../../content/schema';
import {
  addAttempt,
  formatClock,
  groupMistakes,
  spokenDuration,
  summarizeAttempt,
  type ExamAttempt,
} from '../../src/lib/exam';
import { reviewExamMistakes } from '../../src/lib/progress';
import { initStore } from '../../src/lib/store';
import {
  expectedOf,
  itemLabel,
  sectionPercent,
  tfLabel,
  unanswered,
} from '../../src/features/exam/review';

const R = { reviewed: false, reviewer: null } as const;
const mcq = (id: string, gp?: string): Exercise => ({
  id,
  type: 'mcq',
  instruction: 'Chọn đáp án đúng.',
  skill: 'grammar',
  difficulty: 1,
  prompt: 'Я … пла́вать.',
  multiple: false,
  options: [
    { text: 'уме́ю', correct: true, explain: 'kỹ năng' },
    { text: 'могу́', correct: false, explain: 'hoàn cảnh' },
  ],
  ...(gp ? { grammarPoint: gp } : {}),
  ...R,
});

describe('thi như thật: lịch sử', () => {
  const at = (n: number, pct: number): ExamAttempt => ({
    at: n,
    passPercent: 66,
    sections: {
      lexgram: { percent: pct, seconds: 600 },
      reading: { percent: 70, seconds: 300 },
      listening: { percent: 70, seconds: 200 },
      writing: { percent: 80, seconds: 900 },
      speaking: { percent: 66, seconds: 400 },
    },
  });

  it('lần mới nhất lên đầu, giữ tối đa N lần', () => {
    let h: ExamAttempt[] | undefined;
    for (let i = 1; i <= 5; i++) h = addAttempt(h, at(i, 50), 3);
    expect(h!.map((a) => a.at)).toEqual([5, 4, 3]);
  });

  it('tóm tắt: số phần đạt, tổng thời gian', () => {
    expect(summarizeAttempt(at(1, 90))).toEqual({
      passed: 5,
      total: 5,
      passedAll: true,
      seconds: 2400,
    });
    const s = summarizeAttempt(at(1, 65));
    expect(s.passed).toBe(4);
    expect(s.passedAll).toBe(false);
  });
});

describe('thi như thật: đồng hồ', () => {
  it('định dạng mm:ss và h:mm:ss', () => {
    expect(formatClock(0)).toBe('0:00');
    expect(formatClock(65)).toBe('1:05');
    expect(formatClock(50 * 60)).toBe('50:00');
    expect(formatClock(3725)).toBe('1:02:05');
    expect(formatClock(-5)).toBe('0:00');
  });
  it('cách đọc cho trình đọc màn hình', () => {
    expect(spokenDuration(42)).toBe('42 giây');
    expect(spokenDuration(120)).toBe('2 phút');
    expect(spokenDuration(125)).toBe('2 phút 05 giây');
  });
});

describe('thi như thật: gom câu sai theo điểm ngữ pháp', () => {
  it('nhóm nhiều câu trước; câu không có điểm ngữ pháp gom theo phần', () => {
    const items = [
      { exercise: mcq('x.1', 'a2-01.g.gen'), section: 'lexgram' as const },
      { exercise: mcq('x.2', 'a2-16.g.pri-u'), section: 'lexgram' as const },
      { exercise: mcq('x.3'), section: 'reading' as const },
      { exercise: mcq('x.4', 'a2-16.g.pri-u'), section: 'lexgram' as const },
      { exercise: mcq('x.5'), section: 'listening' as const },
      { exercise: mcq('x.6'), section: 'reading' as const },
    ];
    const g = groupMistakes(items);
    expect(g.map((x) => [x.key, x.items.length])).toEqual([
      ['a2-16.g.pri-u', 2],
      ['section:reading', 2],
      ['a2-01.g.gen', 1],
      ['section:listening', 1],
    ]);
    expect(g[1]!.grammarPoint).toBeNull();
  });
});

describe('thi như thật: xem lại đáp án', () => {
  it('đáp án đúng khi chưa trả lời', () => {
    expect(expectedOf(mcq('x.1'))).toBe('уме́ю');
    const tf: Exercise = {
      id: 'r.1',
      type: 'reading-tf',
      instruction: '…',
      skill: 'reading',
      difficulty: 1,
      text: 'Я студе́нт. Я живу́ в Москве́.',
      statements: [
        { text: 'A', answer: 'true', explain: '…' },
        { text: 'B', answer: 'ni', explain: '…' },
      ],
      ...R,
    };
    expect(expectedOf(tf)).toBe('true,ni');
    expect(tfLabel('ni')).toBe('Không có thông tin');
    expect(itemLabel(tf)).toBe('Я студе́нт.');
    const u = unanswered(tf);
    expect(u).toMatchObject({ score: 0, verdict: 'wrong', answer: '' });
  });

  it('nhãn của câu có chỗ trống', () => {
    const gap: Exercise = {
      id: 'g.1',
      type: 'inflect',
      instruction: '…',
      skill: 'grammar',
      difficulty: 1,
      text: 'Я подари́ла [[0]] шарф.',
      gaps: [{ base: 'оте́ц', form: 'cách 3', answers: ['отцу́'], traps: [] }],
      ...R,
    };
    expect(itemLabel(gap)).toBe('Я подари́ла … шарф.');
    expect(expectedOf(gap)).toBe('отцу́');
  });

  it('điểm phần: câu chưa trả lời tính 0', () => {
    const ok = { score: 1, verdict: 'correct' as const, answer: '', expected: '', explanation: '' };
    expect(sectionPercent([ok, null, ok, { ...ok, score: 0.5 }])).toBe(63);
    expect(sectionPercent([])).toBe(0);
  });
});

describe('thi như thật: đưa vào ôn tập', () => {
  it('ghi Sổ lỗi sai và lịch ôn, không tính là ngày có học', async () => {
    const s = await initStore();
    const wrong = {
      exercise: mcq('a2-exam.lg99', 'a2-12.g.moch-umet'),
      score: 0,
      verdict: 'wrong' as const,
      answer: 'могу́',
      expected: 'уме́ю',
      explanation: 'hoàn cảnh',
    };
    const right = {
      ...wrong,
      exercise: mcq('a2-exam.lg98'),
      score: 1,
      verdict: 'correct' as const,
    };
    expect(await reviewExamMistakes([wrong, right])).toBe(1);
    const m = await s.getMistake('a2-exam.lg99');
    expect(m).toMatchObject({
      grammarPoint: 'a2-12.g.moch-umet',
      lastAnswer: 'могу́',
      fixed: false,
    });
    expect(await s.getMistake('a2-exam.lg98')).toBeUndefined();
    const cards = await s.listCards();
    expect(cards.map((c) => c.id).sort()).toEqual(
      expect.arrayContaining([
        expect.stringContaining('a2-12.g.moch-umet'),
        expect.stringContaining('a2-exam.lg99'),
      ]),
    );
    // Không cộng XP, không ghi hoạt động ngày.
    expect(await s.listActivity()).toEqual([]);
  });
});
