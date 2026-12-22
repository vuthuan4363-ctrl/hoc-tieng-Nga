import { describe, expect, it } from 'vitest';
import { newCard, reviewCard, type Grade } from '../../src/lib/srs';
import type { StoredCard } from '../../src/lib/storage/types';
import { packCards, standardCardId, unpackCards } from '../../src/lib/storage/transfer-pack';

const T0 = Date.UTC(2026, 10, 3, 8, 30);

function sample(): StoredCard[] {
  const out: StoredCard[] = [];
  for (let i = 0; i < 30; i++) {
    for (const dir of ['ru-vi', 'vi-ru'] as const) {
      let c = newCard(
        {
          id: `w:word${i}:${dir}`,
          kind: 'word',
          ref: `word${i}`,
          unitId: `a1-0${(i % 9) + 1}`,
          direction: dir,
        },
        T0 + i * 1000,
      );
      for (let r = 0; r < i % 5; r++)
        c = reviewCard(c, ((r % 4) + 1) as Grade, T0 + (r + 1) * 86_400_000 + i * 777);
      out.push(c);
    }
  }
  out.push(newCard({ id: 'g:a1-03.g.adj', kind: 'grammar', ref: 'a1-03.g.adj', unitId: null }, T0));
  out.push({
    ...newCard({ id: 'x:a1-03.p05', kind: 'exercise', ref: 'a1-03.p05', unitId: 'a1-03' }, T0),
    suspended: true,
  });
  // id không theo quy tắc chuẩn vẫn giữ nguyên.
  out.push(
    newCard({ id: 'tu-cu-123', kind: 'word', ref: 'old', unitId: null, direction: 'ru-vi' }, T0),
  );
  return out;
}

describe('nén thẻ ôn cho mã chuyển máy', () => {
  it('giải nén ra đúng thẻ (thời điểm làm tròn tới phút, số thực tới 0,01)', () => {
    const cards = sample();
    const back = unpackCards(JSON.parse(JSON.stringify(packCards(cards))));
    expect(back).toHaveLength(cards.length);
    back.forEach((b, i) => {
      const c = cards[i]!;
      expect(b.id).toBe(c.id);
      expect(b.kind).toBe(c.kind);
      expect(b.ref).toBe(c.ref);
      expect(b.direction).toBe(c.direction);
      expect(b.unitId).toBe(c.unitId);
      expect(b.suspended).toBe(c.suspended);
      expect(Math.abs(b.createdAt - c.createdAt)).toBeLessThanOrEqual(30_000);
      expect(Math.abs(b.fsrs.due - c.fsrs.due)).toBeLessThanOrEqual(30_000);
      expect(b.fsrs.last_review === null).toBe(c.fsrs.last_review === null);
      expect(b.fsrs.stability).toBeCloseTo(c.fsrs.stability, 2);
      expect(b.fsrs.difficulty).toBeCloseTo(c.fsrs.difficulty, 2);
      for (const k of [
        'elapsed_days',
        'scheduled_days',
        'learning_steps',
        'reps',
        'lapses',
        'state',
      ] as const)
        expect(b.fsrs[k]).toBe(c.fsrs[k]);
    });
  });

  it('id chuẩn khớp quy tắc của srs.ts', () => {
    expect(standardCardId({ kind: 'word', ref: 'a', direction: 'vi-ru' })).toBe('w:a:vi-ru');
    expect(standardCardId({ kind: 'grammar', ref: 'p' })).toBe('g:p');
    expect(standardCardId({ kind: 'exercise', ref: 'e' })).toBe('x:e');
  });

  it('gọn hơn nhiều so với JSON nguyên', () => {
    const cards = sample();
    expect(JSON.stringify(packCards(cards)).length).toBeLessThan(JSON.stringify(cards).length / 2);
    expect(unpackCards(packCards([]))).toEqual([]);
  });
});
