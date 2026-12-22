/**
 * Báo cáo học tập hằng tuần: hàm thuần, chỉ tổng hợp dữ liệu đã có trên máy.
 * Tuần tính từ thứ Hai đến Chủ nhật (giống chuỗi ngày và trang Tiến độ).
 */
import type { Exercise } from '../../content/schema';
import { addDays, dayKey, isActive, parseDay, weekKey } from './activity';
import type { DayActivity, Mistake, ReportSkill, StoredCard, UnitProgress } from './storage/types';

export const SKILL_LABELS: Record<ReportSkill, string> = {
  vocabulary: 'Từ vựng',
  grammar: 'Ngữ pháp',
  pronunciation: 'Phát âm, trọng âm',
  listening: 'Nghe',
  reading: 'Đọc',
  writing: 'Viết, dịch',
};

/** Kỹ năng chính mà một bài tập luyện. */
export function skillOfExercise(
  ex: Pick<Exercise, 'type'> & { grammarPoint?: string },
): ReportSkill {
  switch (ex.type) {
    case 'dictation':
    case 'listen-choose':
      return 'listening';
    case 'stress':
    case 'minimal-pair':
      return 'pronunciation';
    case 'reading-tf':
    case 'order-paragraph':
      return 'reading';
    case 'translate':
    case 'writing':
      return 'writing';
    case 'match':
      return 'vocabulary';
    case 'mcq':
    case 'gap':
      return ex.grammarPoint ? 'grammar' : 'vocabulary';
    default:
      // inflect, aspect, transform, fix-error, order-words
      return 'grammar';
  }
}

/** Thứ Hai của tuần trước. */
export function lastWeekKey(now = new Date()): string {
  return dayKey(addDays(parseDay(weekKey(now)), -7));
}

export interface WeekTotals {
  minutes: number;
  activeDays: number;
  xp: number;
  exercises: number;
  reviews: number;
  newWords: number;
  /** Độ chính xác theo kỹ năng: tỉ lệ 0–1 và số câu. */
  skills: Partial<Record<ReportSkill, { accuracy: number; count: number }>>;
  /** Độ chính xác chung của bài tập có chấm (null nếu chưa làm câu nào). */
  accuracy: number | null;
}

export interface WeekReport {
  /** Thứ Hai đầu tuần (YYYY-MM-DD). */
  week: string;
  /** Chủ nhật cuối tuần. */
  end: string;
  totals: WeekTotals;
  previous: WeekTotals;
  /** Mục tiêu phút của cả tuần. */
  goalMinutes: number;
  /** Phút học theo từng ngày, thứ Hai → Chủ nhật. */
  daily: { day: string; minutes: number }[];
  unitsPassed: string[];
  /** Từ đã thuộc (thẻ Nga → Việt ở trạng thái Review) tính đến hiện tại. */
  wordsKnownNow: number;
  /** Điểm ngữ pháp sai trong tuần, nhiều nhất trước. */
  grammarMistakes: { point: string; count: number; unfixed: number }[];
  suggestions: string[];
}

export function weekTotals(activity: DayActivity[], week: string): WeekTotals {
  const start = parseDay(week);
  const map = new Map(activity.map((a) => [a.day, a]));
  const t: WeekTotals = {
    minutes: 0,
    activeDays: 0,
    xp: 0,
    exercises: 0,
    reviews: 0,
    newWords: 0,
    skills: {},
    accuracy: null,
  };
  let sec = 0;
  const sum: Partial<Record<ReportSkill, [number, number]>> = {};
  for (let d = 0; d < 7; d++) {
    const a = map.get(dayKey(addDays(start, d)));
    if (!a) continue;
    sec += a.seconds;
    if (isActive(a)) t.activeDays++;
    t.xp += a.xp;
    t.exercises += a.exercises;
    t.reviews += a.reviews;
    t.newWords += a.newWords;
    for (const [k, v] of Object.entries(a.skills ?? {}) as [ReportSkill, [number, number]][]) {
      const cur = sum[k] ?? [0, 0];
      sum[k] = [cur[0] + v[0], cur[1] + v[1]];
    }
  }
  t.minutes = Math.round(sec / 60);
  let right = 0;
  let total = 0;
  for (const [k, [r, n]] of Object.entries(sum) as [ReportSkill, [number, number]][]) {
    if (!n) continue;
    t.skills[k] = { accuracy: r / n, count: n };
    right += r;
    total += n;
  }
  t.accuracy = total ? right / total : null;
  return t;
}

export interface ReportInput {
  week: string;
  activity: DayActivity[];
  units: UnitProgress[];
  cards: StoredCard[];
  mistakes: Mistake[];
  /** Mục tiêu phút mỗi tuần (từ lộ trình, hoặc mục tiêu ngày × 7). */
  goalMinutes: number;
  /** Unit lộ trình xếp cho tuần sau (nếu có lộ trình). */
  nextWeekUnits?: string[];
  /** Tên điểm ngữ pháp (id → tên), để viết gợi ý dễ hiểu. */
  grammarTitle?: (id: string) => string | undefined;
}

const pct = (x: number) => `${Math.round(x * 100)}%`;

export function buildWeekReport(i: ReportInput): WeekReport {
  const start = parseDay(i.week);
  const from = start.getTime();
  const to = addDays(start, 7).getTime();
  const inWeek = (t: number | undefined) => t !== undefined && t >= from && t < to;
  const totals = weekTotals(i.activity, i.week);
  const previous = weekTotals(i.activity, dayKey(addDays(start, -7)));
  const map = new Map(i.activity.map((a) => [a.day, a]));
  const daily = Array.from({ length: 7 }, (_, d) => {
    const day = dayKey(addDays(start, d));
    return { day, minutes: Math.round((map.get(day)?.seconds ?? 0) / 60) };
  });
  const unitsPassed = i.units
    .filter((u) => u.passed && inWeek(u.passedAt ?? u.updatedAt))
    .map((u) => u.unitId)
    .sort();
  const wordsKnownNow = i.cards.filter(
    (c) => c.kind === 'word' && c.direction === 'ru-vi' && c.fsrs.state === 2,
  ).length;
  const byPoint = new Map<string, { count: number; unfixed: number }>();
  for (const m of i.mistakes) {
    if (!m.grammarPoint || !inWeek(m.lastAt)) continue;
    const cur = byPoint.get(m.grammarPoint) ?? { count: 0, unfixed: 0 };
    cur.count++;
    if (!m.fixed) cur.unfixed++;
    byPoint.set(m.grammarPoint, cur);
  }
  const grammarMistakes = [...byPoint]
    .map(([point, v]) => ({ point, ...v }))
    .sort((a, b) => b.count - a.count || a.point.localeCompare(b.point))
    .slice(0, 5);

  const suggestions: string[] = [];
  if (totals.minutes === 0) {
    suggestions.push(
      'Tuần này chưa có buổi học nào. Tuần tới chỉ cần bắt đầu bằng 10 phút mỗi ngày.',
    );
  } else if (totals.minutes < i.goalMinutes * 0.8) {
    suggestions.push(
      `Bạn học ${totals.minutes}/${i.goalMinutes} phút mục tiêu. Nếu tuần tới vẫn bận, hãy hạ mục tiêu ngày trong Cài đặt hoặc sửa lộ trình cho vừa sức.`,
    );
  } else {
    suggestions.push(`Bạn đạt ${totals.minutes}/${i.goalMinutes} phút mục tiêu. Giữ nhịp này nhé.`);
  }
  const weak = (
    Object.entries(totals.skills) as [ReportSkill, { accuracy: number; count: number }][]
  )
    .filter(([, v]) => v.count >= 5 && v.accuracy < 0.75)
    .sort((a, b) => a[1].accuracy - b[1].accuracy)[0];
  if (weak)
    suggestions.push(
      `${SKILL_LABELS[weak[0]]} đúng ${pct(weak[1].accuracy)}, thấp nhất tuần. Tuần tới làm lại các bài luyện tập phần này.`,
    );
  const top = grammarMistakes.find((g) => g.unfixed > 0);
  if (top) {
    const name = i.grammarTitle?.(top.point) ?? top.point;
    suggestions.push(`Luyện lại «${name}» trong Sổ lỗi sai (${top.unfixed} câu chưa sửa).`);
  }
  if (i.nextWeekUnits?.length)
    suggestions.push(
      `Theo lộ trình, tuần tới học: ${i.nextWeekUnits.map((u) => u.toUpperCase()).join(', ')}.`,
    );
  return {
    week: i.week,
    end: dayKey(addDays(start, 6)),
    totals,
    previous,
    goalMinutes: i.goalMinutes,
    daily,
    unitsPassed,
    wordsKnownNow,
    grammarMistakes,
    suggestions,
  };
}
