import { describe, expect, it } from 'vitest';
import { recordSection, selfScore, summarize } from '../../src/lib/exam';

describe('thi thử', () => {
  it('giữ điểm cao nhất, cập nhật điểm gần nhất', () => {
    let r = recordSection(undefined, 'reading', 70, 1);
    r = recordSection(r, 'reading', 50, 2);
    expect(r.reading).toEqual({ last: 50, best: 70, at: 2 });
    expect(recordSection(r, 'lexgram', 140).lexgram!.best).toBe(100);
  });

  it('đạt khi mọi phần ≥ ngưỡng', () => {
    let r = recordSection(undefined, 'lexgram', 80);
    for (const id of ['reading', 'listening', 'writing'] as const) r = recordSection(r, id, 66);
    expect(summarize(r, 66)).toEqual({ done: 4, passed: 4, passedAll: false, weak: [] });
    r = recordSection(r, 'speaking', 60);
    expect(summarize(r, 66)).toEqual({ done: 5, passed: 4, passedAll: false, weak: ['speaking'] });
    r = recordSection(r, 'speaking', 70);
    expect(summarize(r, 66).passedAll).toBe(true);
  });

  it('điểm tự chấm theo tiêu chí', () => {
    expect(
      selfScore([
        [true, false],
        [true, true],
      ]),
    ).toBe(75);
    expect(selfScore([])).toBe(0);
  });
});
