/**
 * Nhắc học bằng file lịch .ics: người học chọn giờ và ngày, tải file, mở bằng ứng dụng lịch của máy.
 * App không gửi thông báo, không đăng ký lịch online.
 */
import { CalendarPlus } from 'lucide-preact';
import { useEffect, useState } from 'preact/hooks';
import { Button, Card, Note } from '../../components/ui';
import { buildReminderIcs } from '../../lib/ics';
import { getStore, useSettings } from '../../lib/store';
import p from '../pages.module.css';

const DAYS: [number, string][] = [
  [1, 'T2'],
  [2, 'T3'],
  [3, 'T4'],
  [4, 'T5'],
  [5, 'T6'],
  [6, 'T7'],
  [0, 'CN'],
];
const DAY_NAMES = ['Chủ nhật', 'thứ Hai', 'thứ Ba', 'thứ Tư', 'thứ Năm', 'thứ Sáu', 'thứ Bảy'];

export interface ReminderPrefs {
  time: string;
  weekdays: number[];
  minutes: number;
  alarmBefore: number;
}

export function downloadFile(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ReminderSection() {
  const s = useSettings();
  const [prefs, setPrefs] = useState<ReminderPrefs | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      const store = getStore();
      const saved = await store.getMeta<ReminderPrefs>('reminder');
      if (saved) return setPrefs(saved);
      // Lấy từ quỹ thời gian của lộ trình nếu đã đặt mục tiêu.
      const budget = (await store.getPlannerState())?.goal?.budget;
      const weekdays = budget?.weekdays.length
        ? budget.weekdays
        : budget && budget.daysPerWeek < 7
          ? [1, 2, 3, 4, 5, 6].slice(0, budget.daysPerWeek)
          : [0, 1, 2, 3, 4, 5, 6];
      setPrefs({
        time: '20:00',
        weekdays,
        minutes: budget?.minutesPerDay ?? s.dailyGoalMin,
        alarmBefore: 10,
      });
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ đọc một lần khi mở trang
  }, []);

  if (!prefs) return null;
  const set = (patch: Partial<ReminderPrefs>) => {
    setMsg(null);
    setPrefs({ ...prefs, ...patch });
  };
  const toggleDay = (d: number) =>
    set({
      weekdays: prefs.weekdays.includes(d)
        ? prefs.weekdays.filter((x) => x !== d)
        : [...prefs.weekdays, d],
    });

  const make = async () => {
    const url = `${location.origin}${location.pathname}#/`;
    const text = buildReminderIcs({ ...prefs, url });
    downloadFile('hoc-tieng-nga.ics', text, 'text/calendar;charset=utf-8');
    await getStore().setMeta('reminder', prefs);
    const days = DAYS.filter(([d]) => prefs.weekdays.includes(d)).map(([d]) => DAY_NAMES[d]);
    setMsg(
      `Đã tạo file hoc-tieng-nga.ics: nhắc lúc ${prefs.time} vào ${days.join(', ')}. Mở file để thêm vào lịch.`,
    );
  };

  return (
    <Card>
      <section aria-labelledby="remind-h">
        <h2 id="remind-h">Nhắc học hằng ngày</h2>
        <p class={p.sub}>
          App không gửi thông báo. Bạn tải một file lịch (.ics) rồi mở bằng ứng dụng Lịch của điện
          thoại hoặc máy tính; lịch sẽ nhắc bạn một lần mỗi buổi học.
        </p>
        <div class={p.field}>
          <label class={p.fieldLabel} for="remind-time">
            Giờ học
          </label>
          <input
            id="remind-time"
            class={p.input}
            type="time"
            style={{ maxWidth: '14rem' }}
            required
            value={prefs.time}
            onChange={(e) => set({ time: e.currentTarget.value || prefs.time })}
          />
        </div>
        <fieldset class={p.field}>
          <legend>Ngày học</legend>
          <div class={p.choiceRow}>
            {DAYS.map(([d, l]) => (
              <label key={d} class={p.choice}>
                <input
                  type="checkbox"
                  checked={prefs.weekdays.includes(d)}
                  onChange={() => toggleDay(d)}
                  aria-label={DAY_NAMES[d]}
                />
                {l}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset class={p.field}>
          <legend>Nhắc trước</legend>
          <div class={p.choiceRow}>
            {[0, 10, 30].map((m) => (
              <label key={m} class={p.choice}>
                <input
                  type="radio"
                  name="remind-before"
                  checked={prefs.alarmBefore === m}
                  onChange={() => set({ alarmBefore: m })}
                />
                {m ? `${m} phút` : 'Đúng giờ'}
              </label>
            ))}
          </div>
        </fieldset>
        <p class={p.sub}>Buổi học dài {prefs.minutes} phút (theo mục tiêu của bạn).</p>
        <Button variant="primary" disabled={!prefs.weekdays.length} onClick={() => void make()}>
          <CalendarPlus size={18} aria-hidden="true" /> Tải file nhắc học (.ics)
        </Button>
        {!prefs.weekdays.length && <p class={p.sub}>Chọn ít nhất một ngày.</p>}
        {msg && (
          <p role="status" class={p.sub}>
            {msg}
          </p>
        )}
        <Note tone="info" title="Khi đổi lịch học">
          Tải lại file và mở lại. Một số ứng dụng lịch tự thay lịch cũ; nếu thấy hai lịch nhắc, hãy
          xoá lịch cũ trong ứng dụng Lịch.
        </Note>
      </section>
    </Card>
  );
}
