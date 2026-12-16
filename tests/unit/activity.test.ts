import { describe, expect, it } from 'vitest';
import { computeStreak, dayKey, emptyDay, weeklyTotals } from '../../src/lib/activity';

const act = (days: string[]) => days.map((d) => ({ ...emptyDay(d), xp: 10 }));

describe('streak', () => {
  it('đếm chuỗi liên tiếp, hôm nay chưa học vẫn giữ chuỗi', () => {
    const today = new Date(2026, 11, 16); // thứ Tư
    expect(computeStreak(act(['2026-12-14', '2026-12-15', '2026-12-16']), today)).toMatchObject({
      days: 3,
      todayDone: true,
    });
    expect(computeStreak(act(['2026-12-14', '2026-12-15']), today)).toMatchObject({
      days: 2,
      todayDone: false,
    });
  });

  it('một ngày đóng băng mỗi tuần', () => {
    const today = new Date(2026, 11, 16);
    // Bỏ lỡ thứ Hai 14/12 → được đóng băng.
    const s = computeStreak(act(['2026-12-12', '2026-12-13', '2026-12-15', '2026-12-16']), today);
    expect(s.days).toBe(4);
    expect(s.frozen).toEqual(['2026-12-14']);
    // Bỏ lỡ hai ngày cùng tuần → đứt.
    const t = computeStreak(act(['2026-12-13', '2026-12-16']), today);
    expect(t.days).toBe(1);
  });

  it('dayKey và tổng theo tuần', () => {
    expect(dayKey(new Date(2026, 0, 5))).toBe('2026-01-05');
    const w = weeklyTotals(act(['2026-12-15']), new Date(2026, 11, 16), 2);
    expect(w).toHaveLength(2);
    expect(w[1]).toMatchObject({ week: '2026-12-14', xp: 10 });
  });
});
