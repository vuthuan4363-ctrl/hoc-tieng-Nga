/**
 * Mục tiêu ngày, chuỗi ngày học (có 1 ngày "đóng băng" mỗi tuần) và XP.
 * Không có đếm ngược gây áp lực; chuỗi ngày chỉ là thông tin khích lệ.
 */
import type { DayActivity, ReportSkill } from './storage/types';

/** YYYY-MM-DD theo giờ địa phương. */
export function dayKey(d: Date | number): string {
  const x = typeof d === 'number' ? new Date(d) : d;
  const m = String(x.getMonth() + 1).padStart(2, '0');
  const day = String(x.getDate()).padStart(2, '0');
  return `${x.getFullYear()}-${m}-${day}`;
}

export function parseDay(k: string): Date {
  const [y, m, d] = k.split('-').map(Number) as [number, number, number];
  return new Date(y, m - 1, d);
}

export function addDays(d: Date, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

/** Khoá tuần (thứ Hai đầu tuần) của một ngày. */
export function weekKey(d: Date): string {
  const wd = (d.getDay() + 6) % 7; // 0 = thứ Hai
  return dayKey(addDays(d, -wd));
}

export function emptyDay(day: string): DayActivity {
  return { day, seconds: 0, xp: 0, exercises: 0, reviews: 0, newWords: 0 };
}

export function addToDay(a: DayActivity, delta: Partial<Omit<DayActivity, 'day'>>): DayActivity {
  let skills = a.skills;
  if (delta.skills) {
    skills = { ...a.skills };
    for (const [k, v] of Object.entries(delta.skills) as [ReportSkill, [number, number]][]) {
      const cur = skills[k] ?? [0, 0];
      skills[k] = [cur[0] + v[0], cur[1] + v[1]];
    }
  }
  return {
    ...(skills ? { skills } : {}),
    day: a.day,
    seconds: a.seconds + (delta.seconds ?? 0),
    xp: a.xp + (delta.xp ?? 0),
    exercises: a.exercises + (delta.exercises ?? 0),
    reviews: a.reviews + (delta.reviews ?? 0),
    newWords: a.newWords + (delta.newWords ?? 0),
  };
}

/** Một ngày được tính là "có học" khi có XP hoặc ít nhất 60 giây. */
export function isActive(a: DayActivity | undefined): boolean {
  return !!a && (a.xp > 0 || a.seconds >= 60);
}

export interface StreakInfo {
  days: number;
  /** Các ngày được "đóng băng" (bỏ lỡ nhưng không làm đứt chuỗi). */
  frozen: string[];
  /** Hôm nay đã học chưa. */
  todayDone: boolean;
}

/**
 * Tính chuỗi ngày học tính đến hôm nay.
 * - Nếu hôm nay chưa học, chuỗi vẫn còn (tính đến hôm qua).
 * - Mỗi tuần (thứ Hai → Chủ nhật) được bỏ lỡ tối đa 1 ngày mà chuỗi không đứt.
 */
export function computeStreak(activity: DayActivity[], today: Date): StreakInfo {
  const map = new Map(activity.map((a) => [a.day, a]));
  const todayK = dayKey(today);
  const todayDone = isActive(map.get(todayK));
  let cursor = todayDone ? today : addDays(today, -1);
  let days = todayDone ? 0 : 0;
  const frozen: string[] = [];
  const usedWeeks = new Set<string>();
  // Giới hạn an toàn: 10 năm.
  for (let i = 0; i < 3650; i++) {
    const k = dayKey(cursor);
    if (isActive(map.get(k))) {
      days++;
    } else {
      const wk = weekKey(cursor);
      // Chỉ đóng băng nếu trước đó còn ngày học (không đóng băng ở cuối chuỗi).
      const prevActive = isActive(map.get(dayKey(addDays(cursor, -1))));
      if (!usedWeeks.has(wk) && prevActive && days > 0) {
        usedWeeks.add(wk);
        frozen.push(k);
      } else break;
    }
    cursor = addDays(cursor, -1);
  }
  return { days, frozen, todayDone };
}

/** XP cho từng hoạt động (đơn giản, minh bạch). */
export const XP = {
  exerciseCorrect: 10,
  exerciseAlmost: 7,
  exerciseWrong: 2,
  review: 3,
  unitPart: 15,
  unitPassed: 50,
} as const;

/** Tổng hợp theo tuần (8 tuần gần nhất) cho biểu đồ tiến bộ. */
export function weeklyTotals(activity: DayActivity[], today: Date, weeks = 8) {
  const thisWeek = parseDay(weekKey(today));
  const out: { week: string; xp: number; minutes: number }[] = [];
  for (let w = weeks - 1; w >= 0; w--) {
    const start = addDays(thisWeek, -7 * w);
    let xp = 0;
    let sec = 0;
    for (let d = 0; d < 7; d++) {
      const a = activity.find((x) => x.day === dayKey(addDays(start, d)));
      if (a) {
        xp += a.xp;
        sec += a.seconds;
      }
    }
    out.push({ week: dayKey(start), xp, minutes: Math.round(sec / 60) });
  }
  return out;
}
