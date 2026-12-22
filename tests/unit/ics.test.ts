import { describe, expect, it } from 'vitest';
import { buildReminderIcs, escapeText, firstDay, foldLine, REMINDER_UID } from '../../src/lib/ics';

const base = {
  time: '19:30',
  weekdays: [1, 3, 5],
  minutes: 30,
  alarmBefore: 10,
  url: 'https://example.org/hoc-tieng-nga/#/',
  // Chủ nhật 20/12/2026, 08:00 giờ máy
  now: new Date(2026, 11, 20, 8, 0),
};

describe('file nhắc học .ics', () => {
  it('có đủ khối bắt buộc, dùng CRLF', () => {
    const s = buildReminderIcs(base);
    expect(s.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\n')).toBe(true);
    expect(s.endsWith('END:VCALENDAR\r\n')).toBe(true);
    expect(s.split('\r\n').filter((l) => l === 'BEGIN:VEVENT')).toHaveLength(1);
    expect(s).not.toMatch(/[^\r]\n/);
    expect(s).toContain(`UID:${REMINDER_UID}`);
  });

  it('lặp theo các thứ đã chọn, bắt đầu từ ngày học gần nhất', () => {
    const s = buildReminderIcs(base);
    expect(s).toContain('RRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR');
    expect(s).toContain('DTSTART:20261221T193000'); // thứ Hai 21/12
    expect(s).toContain('DTEND:20261221T200000');
    expect(s).toContain('TRIGGER:-PT10M');
  });

  it('buổi học qua nửa đêm vẫn có giờ kết thúc đúng', () => {
    const s = buildReminderIcs({ ...base, time: '23:45', minutes: 30, weekdays: [0] });
    expect(s).toContain('DTSTART:20261220T234500');
    expect(s).toContain('DTEND:20261221T001500');
  });

  it('báo lỗi khi không chọn ngày hoặc giờ sai', () => {
    expect(() => buildReminderIcs({ ...base, weekdays: [] })).toThrow();
    expect(() => buildReminderIcs({ ...base, time: '25:00' })).toThrow();
  });

  it('thoát ký tự đặc biệt và gập dòng dài theo byte UTF-8', () => {
    expect(escapeText('a,b;c\\d\ne')).toBe('a\\,b\\;c\\\\d\\ne');
    const long = 'DESCRIPTION:' + 'Học tiếng Nga '.repeat(12);
    const folded = foldLine(long);
    for (const part of folded.split('\r\n'))
      expect(new TextEncoder().encode(part).length).toBeLessThanOrEqual(75);
    expect(folded.replace(/\r\n /g, '')).toBe(long);
  });

  it('firstDay chọn hôm nay nếu hôm nay là ngày học', () => {
    expect(firstDay(base.now, [0]).getDate()).toBe(20);
    expect(firstDay(base.now, [6]).getDate()).toBe(26);
  });
});
