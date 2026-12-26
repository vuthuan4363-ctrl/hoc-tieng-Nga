import { describe, expect, it } from 'vitest';
import {
  addToDay,
  computeStreak,
  dayKey,
  emptyDay,
  isActive,
  weeklyTotals,
} from '../../src/lib/activity';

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

describe('ngày có học (isActive)', () => {
  const d = '2026-12-20';
  // Bản ghi mới như bumpToday tạo ra.
  const fresh = (day: string) => ({ ...emptyDay(day), v: 2 as const });
  it('mở bài rồi thoát (0 XP, 0 phút) không tính là đã học', () => {
    expect(isActive(emptyDay(d))).toBe(false);
    // Đồng hồ học đếm dưới 1 phút.
    expect(isActive(addToDay(fresh(d), { seconds: 55 }))).toBe(false);
    // Chỉ thêm thẻ từ, chưa trả lời gì.
    expect(isActive(addToDay(fresh(d), { newWords: 12 }))).toBe(false);
  });
  it('XP không kèm hoạt động thật (bản ghi mới) không tính', () => {
    expect(isActive(addToDay(fresh(d), { xp: 20, correct: 0, parts: 0, games: 0 }))).toBe(false);
    const questOnly = { ...fresh(d), xp: 20 };
    expect(isActive(questOnly)).toBe(false);
  });
  it('addToDay giữ dấu v của bản ghi mới', () => {
    expect(addToDay(fresh(d), { xp: 5 }).v).toBe(2);
  });
  it('tính khi có ≥ 1 câu trả lời, 1 thẻ ôn, 1 lượt chơi, 1 phần bài hoặc ≥ 1 phút', () => {
    expect(isActive(addToDay(fresh(d), { exercises: 1, xp: 2 }))).toBe(true);
    expect(isActive(addToDay(fresh(d), { reviews: 1, xp: 3 }))).toBe(true);
    expect(isActive(addToDay(fresh(d), { games: 1 }))).toBe(true);
    expect(isActive(addToDay(fresh(d), { parts: 1, xp: 15 }))).toBe(true);
    expect(isActive(addToDay(fresh(d), { seconds: 60 }))).toBe(true);
  });
  it('bản ghi cũ (không có v) có XP vẫn giữ chuỗi', () => {
    expect(isActive({ ...emptyDay(d), xp: 15 })).toBe(true);
  });
  it('chỉ mở bài hôm nay không cộng chuỗi', () => {
    const today = new Date(2026, 11, 16);
    const act = [
      { ...fresh('2026-12-15'), exercises: 3, xp: 30 },
      addToDay(fresh('2026-12-16'), { newWords: 10, seconds: 20 }),
    ];
    expect(computeStreak(act, today)).toMatchObject({ days: 1, todayDone: false });
  });
});
