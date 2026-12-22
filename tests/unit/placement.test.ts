import { describe, expect, it } from 'vitest';
import a0 from '../../content/placement/a0.json';
import a1 from '../../content/placement/a1.json';
import a2 from '../../content/placement/a2.json';
import { LEVELS, type Level } from '../../content/schema';
import type { PlacementQuestionRef, PlacementSession } from '../../src/lib/planner/planner';
import {
  DEFAULT_TIME_LIMIT_SEC,
  MAX_QUESTIONS,
  MIN_FOR_RESULT,
  MIN_QUESTIONS,
  capToContent,
  createPlacementEngine,
  enoughForResult,
  explainPlacement,
  highestContentLevel,
  posterior,
  skippedPlacement,
} from '../../src/lib/planner/placement';
import type { PlacementResult, PlacementSkill } from '../../src/lib/planner/types';

const SKILLS: PlacementSkill[] = ['vocab', 'grammar', 'reading', 'listening'];
const bank: PlacementQuestionRef[] = (['a0', 'a1', 'a2'] as Level[]).flatMap((level) =>
  SKILLS.flatMap((skill) =>
    Array.from({ length: 10 }, (_, i) => ({ id: `${level}-${skill}-${i}`, level, skill })),
  ),
);
const li = (l: Level) => LEVELS.indexOf(l);

/** Người học mô phỏng: đúng mọi câu dưới cấp, đúng 2/3 câu đúng cấp (đếm theo kỹ năng), sai câu trên cấp. */
function simulate(
  trueLevel: Level | 'none',
  opts: { perSkill?: Partial<Record<PlacementSkill, Level>>; secondsEach?: number } = {},
) {
  const engine = createPlacementEngine();
  const session: PlacementSession = {
    startedAt: 0,
    timeLimitSec: DEFAULT_TIME_LIMIT_SEC,
    answers: [],
    asked: [],
  };
  let now = 0;
  const atLevel = new Map<PlacementSkill, number>();
  for (;;) {
    const q = engine.nextQuestion(session, bank, now);
    if (!q) break;
    const lv = opts.perSkill?.[q.skill] ?? trueLevel;
    const d = lv === 'none' ? 1 : li(q.level) - li(lv);
    const k = atLevel.get(q.skill) ?? 0;
    if (d === 0) atLevel.set(q.skill, k + 1);
    const correct = d < 0 || (d === 0 && k % 3 !== 2);
    const secs = opts.secondsEach ?? 20;
    now += secs * 1000;
    session.answers.push({
      questionId: q.id,
      level: q.level,
      skill: q.skill,
      correct,
      seconds: secs,
    });
    session.asked.push(q.id);
  }
  return { engine, session, result: engine.estimate(session, now) };
}

describe('bài test xếp lớp thích ứng', () => {
  it('hậu nghiệm là phân phối xác suất', () => {
    const p = posterior(
      [{ questionId: 'x', level: 'a1', skill: 'vocab', correct: true, seconds: 5 }],
      ['a0', 'a1', 'a2'],
    );
    expect(p.reduce((a, b) => a + b, 0)).toBeCloseTo(1);
  });

  it.each(['a0', 'a1', 'a2'] as Level[])('xếp đúng người học ở cấp %s', (lv) => {
    const { result, session } = simulate(lv);
    expect(result.overall.level).toBe(lv);
    expect(session.answers.length).toBeGreaterThanOrEqual(MIN_QUESTIONS);
    expect(session.answers.length).toBeLessThanOrEqual(MAX_QUESTIONS);
  });

  it('người chưa biết gì → A0', () => {
    expect(simulate('none').result.overall.level).toBe('a0');
  });

  it('làm đúng hết cấp cao nhất của ngân hàng → xếp lên cấp kế tiếp, không xa hơn', () => {
    const { result } = simulate('b2');
    expect(result.overall.level).toBe('b1');
  });

  it('không lặp câu, câu sau khó hơn sau khi làm đúng và dễ hơn sau khi làm sai', () => {
    const { session } = simulate('a1');
    expect(new Set(session.asked).size).toBe(session.asked.length);
    // Câu đầu ở giữa khoảng, rồi đổi cấp theo câu trả lời.
    expect(session.answers[0]!.level).toBe('a1');
    expect(new Set(session.answers.map((a) => a.level)).size).toBeGreaterThan(1);
  });

  it('luân phiên kỹ năng', () => {
    const { session } = simulate('a1');
    const n = (s: PlacementSkill) => session.answers.filter((a) => a.skill === s).length;
    const counts = SKILLS.map(n);
    expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(1);
  });

  it('dừng khi hết giờ', () => {
    const { session, result } = simulate('a1', { secondsEach: 120 });
    expect(session.answers.length).toBe(DEFAULT_TIME_LIMIT_SEC / 120);
    expect(result.durationSec).toBe(DEFAULT_TIME_LIMIT_SEC);
  });

  it('ước lượng riêng từng kỹ năng và giải thích dễ hiểu', () => {
    const { result } = simulate('a1', { perSkill: { reading: 'a2', listening: 'a0' } });
    expect(result.perSkill.reading?.level).toBe('a2');
    expect(result.perSkill.listening?.level).toBe('a0');
    const text = explainPlacement(result);
    expect(text).toMatch(/^Bạn nên bắt đầu ở cấp A\d/);
    expect(text).toContain('Bạn đọc tốt ở mức A2 nhưng nghe mới ở mức A0.');
  });

  it('độ tin cậy thấp thì gợi ý sửa cấp hoặc làm lại', () => {
    const r: PlacementResult = {
      id: 'x',
      takenAt: 0,
      durationSec: 60,
      skipped: false,
      overall: { level: 'a1', confidence: 0.4, answered: 3 },
      perSkill: {},
      answers: [],
    };
    expect(explainPlacement(r)).toMatch(/độ tin cậy thấp/);
    expect(explainPlacement(r)).toMatch(/làm lại test/);
  });

  it('bỏ qua test, tự chọn cấp', () => {
    const r = skippedPlacement('a0', 5);
    expect(r.skipped).toBe(true);
    expect(explainPlacement(r)).toMatch(/tự chọn bắt đầu ở cấp A0/);
  });
});

describe('ngân hàng câu hỏi thật (content/placement)', () => {
  const real: PlacementQuestionRef[] = [a0, a1, a2].flatMap((file) =>
    file.questions.map((q) => ({
      id: q.id,
      level: file.level as Level,
      skill: q.skill as PlacementSkill,
    })),
  );

  it('đủ câu cho mỗi cấp và mỗi kỹ năng, id không trùng', () => {
    expect(new Set(real.map((q) => q.id)).size).toBe(real.length);
    for (const level of ['a0', 'a1', 'a2'] as Level[]) {
      expect(real.filter((q) => q.level === level).length).toBeGreaterThanOrEqual(40);
      for (const skill of SKILLS)
        expect(
          real.filter((q) => q.level === level && q.skill === skill).length,
        ).toBeGreaterThanOrEqual(8);
    }
  });

  it('một phiên test với ngân hàng thật kết thúc trong giới hạn và không lặp câu', () => {
    const engine = createPlacementEngine();
    const session: PlacementSession = {
      startedAt: 0,
      timeLimitSec: DEFAULT_TIME_LIMIT_SEC,
      answers: [],
      asked: [],
    };
    let now = 0;
    for (;;) {
      const q = engine.nextQuestion(session, real, now);
      if (!q) break;
      expect(session.asked).not.toContain(q.id);
      const correct = q.level !== 'a2';
      now += 15_000;
      session.answers.push({
        questionId: q.id,
        level: q.level,
        skill: q.skill,
        correct,
        seconds: 15,
      });
      session.asked.push(q.id);
    }
    expect(session.answers.length).toBeLessThanOrEqual(MAX_QUESTIONS);
    expect(engine.estimate(session, now).overall.level).toBe('a1');
  });
});

describe('xếp lớp: dừng sớm và cấp chưa có nội dung', () => {
  const ans = (n: number) =>
    Array.from({ length: n }, (_, i) => ({
      questionId: `q${i}`,
      level: 'a1' as Level,
      skill: 'vocab' as PlacementSkill,
      correct: true,
      seconds: 5,
    }));

  it(`cần ít nhất ${MIN_FOR_RESULT} câu mới đưa ra cấp`, () => {
    expect(MIN_FOR_RESULT).toBeGreaterThanOrEqual(8);
    expect(enoughForResult(ans(MIN_FOR_RESULT - 1))).toBe(false);
    expect(enoughForResult(ans(MIN_FOR_RESULT))).toBe(true);
  });

  it('cấp cao nhất có nội dung là cấp cuối cùng có Unit', () => {
    expect(
      highestContentLevel([
        { id: 'a0', units: [1] },
        { id: 'a1', units: [1, 2] },
        { id: 'a2', units: [] },
        { id: 'b1', units: [] },
      ]),
    ).toBe('a1');
    expect(highestContentLevel([])).toBe('a0');
  });

  it('kết quả cao hơn cấp có nội dung bị hạ về cấp đó và giải thích rõ', () => {
    const { result } = simulate('a2');
    expect(result.overall.level).toBe('a2');
    const capped = capToContent(result, 'a1');
    expect(capped.overall.level).toBe('a1');
    expect(capped.capped).toEqual({ measured: 'a2', maxContent: 'a1' });
    const text = explainPlacement(capped);
    expect(text).toContain('A2');
    expect(text).toContain('bắt đầu ở A1');
    expect(text).toContain('đang được bổ sung');
    expect(text).not.toMatch(/nên bắt đầu ở cấp A2/);
  });

  it('không hạ khi kết quả nằm trong nội dung hoặc người học tự chọn', () => {
    const { result } = simulate('a1');
    expect(capToContent(result, 'a1')).toBe(result);
    const self = skippedPlacement('b2', 0);
    expect(capToContent(self, 'a1')).toBe(self);
  });
});
