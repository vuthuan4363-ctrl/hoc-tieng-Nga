/**
 * Báo cáo học tập hằng tuần (#/report hoặc #/report/<thứ Hai YYYY-MM-DD>).
 * Chỉ đọc dữ liệu trên máy; muốn gửi giáo viên thì người học tự in hoặc lưu PDF.
 */
import { ChevronLeft, ChevronRight, Printer } from 'lucide-preact';
import { useEffect } from 'preact/hooks';
import type { PageProps } from '../../app/routes';
import { href } from '../../app/router';
import {
  Button,
  Card,
  ErrorState,
  LinkButton,
  Loading,
  Note,
  ProgressBar,
} from '../../components/ui';
import { addDays, dayKey, parseDay, weekKey } from '../../lib/activity';
import { levelOfUnit, loadUnit } from '../../lib/data';
import { buildWeekReport, lastWeekKey, SKILL_LABELS, type WeekTotals } from '../../lib/report';
import type { ReportSkill } from '../../lib/storage/types';
import { useProgressVersion, useSettings, useStore } from '../../lib/store';
import { useAsync } from '../../lib/useAsync';
import p from '../pages.module.css';

const WD = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

function viDate(k: string): string {
  const d = parseDay(k);
  return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
}

function delta(cur: number, prev: number, unit: string): string {
  if (cur === prev) return 'bằng tuần trước';
  return cur > prev
    ? `hơn tuần trước ${cur - prev} ${unit}`
    : `ít hơn tuần trước ${prev - cur} ${unit}`;
}

async function grammarTitles(points: string[]): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  const unitIds = [...new Set(points.map((x) => x.split('.')[0]!))];
  await Promise.all(
    unitIds.map(async (u) => {
      try {
        const unit = await loadUnit(levelOfUnit(u), u);
        for (const g of unit.grammar) out.set(g.id, g.title);
      } catch {
        /* Unit không còn trong nội dung: giữ nguyên id */
      }
    }),
  );
  return out;
}

export default function ReportPage({ route }: PageProps) {
  const store = useStore();
  const settings = useSettings();
  const v = useProgressVersion();
  const seg = route.segments[1];
  const week = seg && /^\d{4}-\d{2}-\d{2}$/.test(seg) ? weekKey(parseDay(seg)) : lastWeekKey();

  const st = useAsync(async () => {
    const [activity, units, cards, mistakes, planner] = await Promise.all([
      store.listActivity(),
      store.listUnits(),
      store.listCards(),
      store.listMistakes(),
      store.getPlannerState(),
    ]);
    const budget = planner.goal?.budget;
    const goalMinutes = budget
      ? budget.minutesPerDay * budget.daysPerWeek
      : settings.dailyGoalMin * 7;
    const nextMonday = dayKey(addDays(parseDay(week), 7));
    const nextWeek = planner.plan?.weeks.find((w) => w.start <= nextMonday && nextMonday <= w.end);
    const points = [
      ...new Set(mistakes.map((m) => m.grammarPoint).filter((x): x is string => !!x)),
    ];
    const titles = await grammarTitles(points);
    const report = buildWeekReport({
      week,
      activity,
      units,
      cards,
      mistakes,
      goalMinutes,
      nextWeekUnits: nextWeek?.units,
      grammarTitle: (id) => titles.get(id),
    });
    return { report, titles };
  }, [week, v, settings.dailyGoalMin]);

  // Mở báo cáo tuần trước thì thẻ nhắc ở trang chủ không hiện nữa.
  useEffect(() => {
    if (week === lastWeekKey()) void store.setMeta('reportSeen', week);
  }, [week, store]);

  if (st.status === 'loading') return <Loading />;
  if (st.status === 'error') return <ErrorState onRetry={st.reload} />;
  const { report: r, titles } = st.data;
  const t = r.totals;
  const prevWeek = dayKey(addDays(parseDay(week), -7));
  const nextWeek = dayKey(addDays(parseDay(week), 7));
  const thisWeek = weekKey(new Date());
  const maxMin = Math.max(1, ...r.daily.map((d) => d.minutes));
  const skills = Object.entries(t.skills) as [
    ReportSkill,
    NonNullable<WeekTotals['skills'][ReportSkill]>,
  ][];

  return (
    <section class="stack">
      <div class={p.pageHead}>
        <h1>Báo cáo tuần</h1>
        <p class={p.lead}>
          {viDate(r.week)} – {viDate(r.end)}
          {week === thisWeek && ' (tuần này, chưa hết tuần)'}
        </p>
      </div>
      <nav class="row no-print" aria-label="Chọn tuần" style={{ justifyContent: 'space-between' }}>
        <LinkButton small href={href(`/report/${prevWeek}`)}>
          <ChevronLeft size={16} aria-hidden="true" /> Tuần trước
        </LinkButton>
        {week < thisWeek && (
          <LinkButton small href={href(`/report/${nextWeek}`)}>
            Tuần sau <ChevronRight size={16} aria-hidden="true" />
          </LinkButton>
        )}
      </nav>

      <div class={p.stats}>
        <div class={p.stat}>
          <span class={p.statValue}>{t.minutes}</span>
          <span class={p.statLabel}>
            phút / mục tiêu {r.goalMinutes} ({delta(t.minutes, r.previous.minutes, 'phút')})
          </span>
        </div>
        <div class={p.stat}>
          <span class={p.statValue}>{t.activeDays}/7</span>
          <span class={p.statLabel}>
            ngày có học ({delta(t.activeDays, r.previous.activeDays, 'ngày')})
          </span>
        </div>
        <div class={p.stat}>
          <span class={p.statValue}>{t.newWords}</span>
          <span class={p.statLabel}>từ mới; hiện đã thuộc {r.wordsKnownNow} từ</span>
        </div>
        <div class={p.stat}>
          <span class={p.statValue}>{t.reviews}</span>
          <span class={p.statLabel}>lượt ôn thẻ</span>
        </div>
        <div class={p.stat}>
          <span class={p.statValue}>
            {t.accuracy === null ? '—' : `${Math.round(t.accuracy * 100)}%`}
          </span>
          <span class={p.statLabel}>câu đúng ({t.exercises} câu bài tập)</span>
        </div>
        <div class={p.stat}>
          <span class={p.statValue}>{r.unitsPassed.length}</span>
          <span class={p.statLabel}>
            Unit hoàn thành
            {r.unitsPassed.length
              ? `: ${r.unitsPassed.map((u) => u.toUpperCase()).join(', ')}`
              : ''}
          </span>
        </div>
      </div>

      <Card>
        <h2>Phút học theo ngày</h2>
        <div
          class={p.bars}
          role="img"
          aria-label={`Phút học: ${r.daily.map((d, i) => `${WD[i]} ${d.minutes}`).join(', ')}`}
        >
          {r.daily.map((d, i) => (
            <div key={d.day} class={p.bar}>
              <span>{d.minutes}</span>
              <span class={p.barFill} style={{ height: `${(d.minutes / maxMin) * 100}%` }} />
              <span>{WD[i]}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h2>Độ chính xác theo kỹ năng</h2>
        {skills.length === 0 ? (
          <p class="muted">Tuần này chưa làm bài tập có chấm điểm.</p>
        ) : (
          <div class="stack" style={{ gap: 'var(--sp-3)' }}>
            {skills.map(([k, s]) => (
              <div key={k}>
                <div class="row" style={{ justifyContent: 'space-between' }}>
                  <span>{SKILL_LABELS[k]}</span>
                  <span class={p.sub}>
                    {Math.round(s.accuracy * 100)}% đúng · {s.count} câu
                  </span>
                </div>
                <ProgressBar
                  tone={s.accuracy >= 0.75 ? 'ok' : undefined}
                  value={s.accuracy}
                  label={`${SKILL_LABELS[k]}: ${Math.round(s.accuracy * 100)}% đúng`}
                />
              </div>
            ))}
          </div>
        )}
        <p class={p.sub}>
          Bài viết tự chấm không tính vào đây. Tuần học trước khi có báo cáo này không có số liệu kỹ
          năng.
        </p>
      </Card>

      <Card>
        <h2>Điểm ngữ pháp hay sai</h2>
        {r.grammarMistakes.length === 0 ? (
          <p class="muted">Tuần này không có câu sai thuộc điểm ngữ pháp nào.</p>
        ) : (
          <ul class={p.list}>
            {r.grammarMistakes.map((g) => (
              <li key={g.point} class={p.listItem}>
                <span class={p.listItemMain}>{titles.get(g.point) ?? g.point}</span>
                <span class={p.sub}>
                  {g.count} câu sai{g.unfixed ? `, ${g.unfixed} chưa sửa` : ', đã sửa hết'}
                </span>
              </li>
            ))}
          </ul>
        )}
        {r.grammarMistakes.some((g) => g.unfixed) && (
          <LinkButton small class="no-print" href={href('/mistakes')}>
            Mở Sổ lỗi sai
          </LinkButton>
        )}
      </Card>

      <Card aria-labelledby="sugg-h">
        <h2 id="sugg-h">Gợi ý cho tuần tới</h2>
        <ul>
          {r.suggestions.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </Card>

      <div class="row no-print">
        <Button variant="primary" onClick={() => window.print()}>
          <Printer size={18} aria-hidden="true" /> In hoặc lưu PDF
        </Button>
      </div>
      <Note tone="info" title="Báo cáo chỉ nằm trên máy này">
        App không gửi báo cáo đi đâu. Muốn gửi cho giáo viên, bấm «In hoặc lưu PDF», chọn «Lưu dưới
        dạng PDF» rồi tự gửi file.
      </Note>
    </section>
  );
}
