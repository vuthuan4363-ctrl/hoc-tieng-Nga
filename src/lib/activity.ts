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
  const extra: Partial<Pick<DayActivity, 'correct' | 'parts' | 'games'>> = {};
  for (const k of ['correct', 'parts', 'games'] as const) {
    const v = (a[k] ?? 0) + (delta[k] ?? 0);
    if (v) extra[k] = v;
  }
  return {
    ...(a.v ? { v: a.v } : {}),
    ...(skills ? { skills } : {}),
    ...extra,
    day: a.day,
    seconds: a.seconds + (delta.seconds ?? 0),
    xp: a.xp + (delta.xp ?? 0),
    exercises: a.exercises + (delta.exercises ?? 0),
    reviews: a.reviews + (delta.reviews ?? 0),
    newWords: a.newWords + (delta.newWords ?? 0),
  };
}

/**
 * Một ngày được tính là "có học" chỉ khi có hoạt động thật: ít nhất một câu trả lời (bài tập, thẻ
 * ôn, lượt chơi), một phần bài học đã học xong (không tính màn «Mục tiêu»), hoặc ít nhất 1 phút
 * học được đồng hồ học đếm. Chỉ mở bài rồi thoát không được tính.
 *
 * XP không còn là tiêu chí: XP nhiệm vụ hằng ngày không chứng tỏ có học. Riêng bản ghi cũ (không có
 * `v`, ghi trước bản sửa này) chỉ có XP từ việc học thật nên vẫn được giữ để không làm đứt chuỗi cũ.
 */
export function isActive(a: DayActivity | undefined): boolean {
  if (!a) return false;
  if (a.exercises > 0 || a.reviews > 0 || (a.games ?? 0) > 0 || (a.parts ?? 0) > 0) return true;
  if (a.seconds >= 60) return true;
  return a.v === undefined && a.xp > 0;
}

export interface StreakInfo {
  days: number;
  /** Các ngày được "đóng băng" (bỏ lỡ nhưng không làm đứt chuỗi), mới nhất trước. */
  frozen: string[];
  /** Hôm nay đã học chưa. */
  todayDone: boolean;
  /** Ngày bỏ lỡ vừa được phủ bằng ngày đóng băng dự trữ (người gọi cần lưu lại). */
  newlyReserved: string[];
  /** Ngày mua của các ngày dự trữ vừa dùng (người gọi bỏ khỏi danh sách đang có). */
  consumed: string[];
}

/** Ngày đóng băng dự trữ (đổi bằng XP), lưu trong meta. */
export interface StreakReserve {
  /** Ngày mua (YYYY-MM-DD) của từng ngày dự trữ chưa dùng. */
  owned: string[];
  /** Những ngày bỏ lỡ đã được phủ bằng ngày dự trữ. */
  used: string[];
}

/** Khoảng bỏ lỡ dài nhất có thể phủ: 2 ngày miễn phí (2 tuần) + 2 ngày dự trữ. */
const MAX_GAP = 4;

/**
 * Tính chuỗi ngày học tính đến hôm nay.
 * - Nếu hôm nay chưa học, chuỗi vẫn còn (tính đến hôm qua).
 * - Mỗi tuần (thứ Hai → Chủ nhật) được bỏ lỡ tối đa 1 ngày mà chuỗi không đứt (miễn phí).
 * - Ngoài ra, ngày dự trữ (`reserve.owned`) phủ ngày bỏ lỡ khi tuần đó đã dùng ngày miễn phí.
 *   Một ngày dự trữ chỉ phủ được ngày bỏ lỡ **sau** ngày mua, nên không thể mua để cứu chuỗi cũ.
 * - Chỉ phủ khoảng bỏ lỡ nằm giữa hai ngày có học (không phủ ở cuối chuỗi): ngày dự trữ chỉ bị
 *   dùng khi người học quay lại học sau khoảng bỏ lỡ.
 */
export function computeStreak(
  activity: DayActivity[],
  today: Date,
  reserve: StreakReserve = { owned: [], used: [] },
): StreakInfo {
  const map = new Map(activity.map((a) => [a.day, a]));
  const active = (d: Date) => isActive(map.get(dayKey(d)));
  const todayK = dayKey(today);
  const todayDone = isActive(map.get(todayK));
  const reserved = new Set(reserve.used);
  const pool = [...reserve.owned].sort();
  let cursor = todayDone ? today : addDays(today, -1);
  let days = 0;
  const frozen: string[] = [];
  const newlyReserved: string[] = [];
  const consumed: string[] = [];
  const usedWeeks = new Set<string>();
  // Giới hạn an toàn: 10 năm.
  for (let i = 0; i < 3650; i++) {
    if (active(cursor)) {
      days++;
      cursor = addDays(cursor, -1);
      continue;
    }
    if (days === 0) break;
    // Khoảng bỏ lỡ: các ngày liên tiếp không học, kết thúc ở một ngày có học.
    const run: Date[] = [];
    let c = cursor;
    while (!active(c) && run.length <= MAX_GAP) {
      run.push(c);
      c = addDays(c, -1);
    }
    if (!active(c)) break;
    const weeks = new Set(usedWeeks);
    const take = [...pool];
    const plan: { day: string; how: 'free' | 'used' | string }[] = [];
    let ok = true;
    // Phủ từ ngày cũ nhất để ngày dự trữ mua sớm được dùng trước.
    for (const d of [...run].reverse()) {
      const k = dayKey(d);
      const wk = weekKey(d);
      if (reserved.has(k)) plan.push({ day: k, how: 'used' });
      else if (!weeks.has(wk)) {
        weeks.add(wk);
        plan.push({ day: k, how: 'free' });
      } else {
        const idx = take.findIndex((b) => b < k);
        if (idx < 0) {
          ok = false;
          break;
        }
        plan.push({ day: k, how: take[idx]! });
        take.splice(idx, 1);
      }
    }
    if (!ok) break;
    for (const x of plan.reverse()) {
      frozen.push(x.day);
      if (x.how === 'free') usedWeeks.add(weekKey(parseDay(x.day)));
      else if (x.how !== 'used') {
        newlyReserved.push(x.day);
        consumed.push(x.how);
        pool.splice(pool.indexOf(x.how), 1);
      }
    }
    cursor = c;
  }
  return { days, frozen, todayDone, newlyReserved, consumed };
}

/** XP cho từng hoạt động (đơn giản, minh bạch). */
export const XP = {
  exerciseCorrect: 10,
  exerciseAlmost: 7,
  exerciseWrong: 2,
  review: 3,
  unitPart: 15,
  unitPassed: 50,
  /** Mỗi nhiệm vụ hằng ngày hoàn thành. */
  quest: 20,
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
