import { describe, expect, it } from 'vitest';
import type { ReviewSampleFile } from '../../content/schema';
import { blockStats, type SampleResult } from '../../src/features/admin/review-sample';

const sample = (n: number): ReviewSampleFile => ({
  seed: 't',
  rate: 0.15,
  maxSeriousPer100: 2,
  blocks: [{ id: 'b', level: 'a2', title: 'B', total: n * 2, sampled: n }],
  items: Array.from({ length: n }, (_, i) => ({
    id: `s${i}`,
    block: 'b',
    ru: 'Э́то дом.',
    reason: 'random' as const,
    source: 'x',
  })),
});
const res = (id: string, errors: SampleResult['errors'] = []): SampleResult => ({
  id,
  block: 'b',
  ru: '',
  source: '',
  errors,
  note: '',
  reviewer: 'R',
  at: 0,
});
const all = (n: number, bad: Record<number, SampleResult['errors']> = {}) =>
  Object.fromEntries(Array.from({ length: n }, (_, i) => [`s${i}`, res(`s${i}`, bad[i])]));

describe('blockStats (Duyệt mẫu)', () => {
  it('chưa đọc hết mẫu thì còn «đang đọc»', () => {
    const [b] = blockStats(sample(100), { s0: res('s0') });
    expect(b).toMatchObject({ done: 1, serious: 0, verdict: 'pending' });
  });
  it('đọc hết, 1 lỗi nặng trên 100 câu: đạt', () => {
    const [b] = blockStats(sample(100), all(100, { 3: ['grammar'] }));
    expect(b).toMatchObject({ done: 100, serious: 1, per100: 1, verdict: 'pass' });
  });
  it('lỗi «không tự nhiên» là lỗi nhẹ, không tính vào ngưỡng', () => {
    const [b] = blockStats(sample(50), all(50, { 1: ['natural'], 2: ['natural'], 3: ['natural'] }));
    expect(b).toMatchObject({ serious: 0, minor: 3, verdict: 'pass' });
  });
  it('đủ 2 lỗi nặng trên 100 câu: phải duyệt toàn bộ khối, kể cả khi chưa đọc hết', () => {
    const [b] = blockStats(sample(100), {
      s0: res('s0', ['stress']),
      s1: res('s1', ['translation', 'natural']),
    });
    expect(b).toMatchObject({ serious: 2, verdict: 'full-review' });
  });
  it('kết quả của câu không còn trong mẫu bị bỏ qua', () => {
    const [b] = blockStats(sample(2), { ...all(2), old: res('old', ['grammar']) });
    expect(b).toMatchObject({ done: 2, serious: 0, verdict: 'pass' });
  });
});
