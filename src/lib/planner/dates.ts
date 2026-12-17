/**
 * Tiện ích ngày lịch "YYYY-MM-DD" cho planner. Tính theo UTC trên chuỗi ngày nên không
 * bị lệch vì giờ mùa hè hay múi giờ; "hôm nay" theo giờ địa phương do nơi gọi truyền vào.
 */
import type { DateKey } from './types';

const DAY = 86_400_000;

export function toMs(d: DateKey): number {
  const [y, m, day] = d.split('-').map(Number);
  return Date.UTC(y!, m! - 1, day!);
}

export function fromMs(ms: number): DateKey {
  return new Date(ms).toISOString().slice(0, 10);
}

export function addDays(d: DateKey, n: number): DateKey {
  return fromMs(toMs(d) + n * DAY);
}

/** Số ngày từ a đến b (b − a). */
export function diffDays(a: DateKey, b: DateKey): number {
  return Math.round((toMs(b) - toMs(a)) / DAY);
}

/** Cộng n tháng; ngày 31 sang tháng ngắn hơn thì về ngày cuối tháng. */
export function addMonths(d: DateKey, n: number): DateKey {
  const [y, m, day] = d.split('-').map(Number);
  const first = new Date(Date.UTC(y!, m! - 1 + n, 1));
  const last = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  first.setUTCDate(Math.min(day!, last));
  return fromMs(first.getTime());
}

/** 0 = Chủ nhật … 6 = thứ Bảy. */
export function weekday(d: DateKey): number {
  return new Date(toMs(d)).getUTCDay();
}

/** Ngày địa phương của một thời điểm. */
export function localDateKey(date = new Date()): DateKey {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** "12/2027" hoặc "05/03/2027" cho giao diện tiếng Việt. */
/** Số kiểu Việt Nam: dấu phẩy thập phân, tối đa 1 chữ số lẻ (4,4 tuần). */
export function numVi(n: number): string {
  return (Math.round(n * 10) / 10).toString().replace('.', ',');
}

export function formatVi(d: DateKey, withDay = true): string {
  const [y, m, day] = d.split('-');
  return withDay ? `${day}/${m}/${y}` : `${m}/${y}`;
}
