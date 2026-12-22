/**
 * File lịch nhắc học (iCalendar, RFC 5545). Sinh hoàn toàn trên máy, người học tự mở bằng ứng dụng lịch.
 * Không đăng ký lịch online, không gửi đi đâu (CLAUDE.md mục 2.3). Chỉ nhắc một lần mỗi buổi học (mục 7).
 */

export interface ReminderOptions {
  /** Giờ học, dạng "HH:MM" theo giờ của thiết bị. */
  time: string;
  /** Các thứ học: 0 = Chủ nhật … 6 = thứ Bảy. Ít nhất một thứ. */
  weekdays: number[];
  /** Thời lượng buổi học (phút). */
  minutes: number;
  /** Nhắc trước bao nhiêu phút; 0 = đúng giờ bắt đầu. */
  alarmBefore: number;
  /** Đường dẫn mở app. */
  url: string;
  /** Thời điểm tạo file (để thử nghiệm). */
  now?: Date;
}

const BYDAY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'] as const;
/** UID cố định: một số ứng dụng lịch tự thay sự kiện cũ khi nhập lại file. */
export const REMINDER_UID = 'nhac-hoc-hang-ngay@hoc-tieng-nga';

const pad = (n: number) => String(n).padStart(2, '0');

function localStamp(d: Date, hh: number, mm: number): string {
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(hh)}${pad(mm)}00`;
}

function utcStamp(d: Date): string {
  return d
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '');
}

/** Thoát ký tự đặc biệt trong giá trị TEXT (RFC 5545 §3.3.11). */
export function escapeText(s: string): string {
  return s
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

/** Gập dòng dài quá 75 byte UTF-8 (§3.1), không cắt giữa một ký tự. */
export function foldLine(line: string): string {
  const enc = new TextEncoder();
  const out: string[] = [];
  let cur = '';
  let bytes = 0;
  for (const ch of line) {
    const b = enc.encode(ch).length;
    const limit = out.length === 0 ? 75 : 74; // dòng gập bắt đầu bằng một dấu cách
    if (bytes + b > limit) {
      out.push(cur);
      cur = '';
      bytes = 0;
    }
    cur += ch;
    bytes += b;
  }
  out.push(cur);
  return out.join('\r\n ');
}

export function parseTime(time: string): { hh: number; mm: number } {
  const m = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(time.trim());
  if (!m) throw new Error(`Giờ không hợp lệ: ${time}`);
  return { hh: Number(m[1]), mm: Number(m[2]) };
}

/** Ngày đầu tiên (từ hôm nay) rơi vào một trong các thứ đã chọn. */
export function firstDay(now: Date, weekdays: number[]): Date {
  for (let i = 0; i < 7; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    if (weekdays.includes(d.getDay())) return d;
  }
  return now;
}

export function buildReminderIcs(o: ReminderOptions): string {
  const days = [...new Set(o.weekdays)].filter((d) => d >= 0 && d <= 6).sort();
  if (!days.length) throw new Error('Chọn ít nhất một ngày trong tuần.');
  const { hh, mm } = parseTime(o.time);
  const now = o.now ?? new Date();
  const start = firstDay(now, days);
  const endMin = hh * 60 + mm + Math.max(5, o.minutes);
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate(), 0, endMin);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//hoc-tieng-nga//nhac-hoc//VI',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${REMINDER_UID}`,
    `DTSTAMP:${utcStamp(now)}`,
    // Giờ «trôi» (không TZID): luôn theo giờ địa phương của máy, kể cả khi đổi múi giờ (Việt Nam ↔ Nga).
    `DTSTART:${localStamp(start, hh, mm)}`,
    `DTEND:${localStamp(end, end.getHours(), end.getMinutes())}`,
    `RRULE:FREQ=WEEKLY;BYDAY=${days.map((d) => BYDAY[d]).join(',')}`,
    `SUMMARY:${escapeText(`Học tiếng Nga ${o.minutes} phút`)}`,
    `DESCRIPTION:${escapeText(`Mở app và bấm «Bắt đầu»: ${o.url}`)}`,
    `URL:${o.url}`,
    'TRANSP:TRANSPARENT',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeText('Đến giờ học tiếng Nga')}`,
    `TRIGGER:-PT${Math.max(0, Math.round(o.alarmBefore))}M`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.map(foldLine).join('\r\n') + '\r\n';
}
