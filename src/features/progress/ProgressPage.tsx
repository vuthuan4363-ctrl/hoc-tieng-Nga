/** Trang Tiến độ: phần trăm từng cấp, số từ đã thuộc, điểm từng kỹ năng, lịch học dạng heatmap, XP theo tuần. */
import { href } from '../../app/router';
import { BadgeArt } from '../../components/BadgeArt';
import { Badge, Card, ErrorState, LinkButton, Loading, ProgressBar } from '../../components/ui';
import { dayKey, weeklyTotals } from '../../lib/activity';
import { unitStatuses } from '../../lib/course';
import { BADGES } from '../../lib/motivation';
import { useProgressVersion, useSettings, useStore } from '../../lib/store';
import { useAsync } from '../../lib/useAsync';
import { loadAchievements, viDate } from '../achievements/data';
import p from '../pages.module.css';

export default function ProgressPage() {
  const store = useStore();
  const v = useProgressVersion();
  const settings = useSettings();
  const st = useAsync(async () => {
    const [a, cards] = await Promise.all([loadAchievements(store, settings), store.listCards()]);
    return { ...a, cards };
  }, [v]);
  if (st.status === 'loading') return <Loading />;
  if (st.status === 'error') return <ErrorState onRetry={st.reload} />;
  const { catalog, units, cards, activity, streak, bestStreak, badges } = st.data;
  const statuses = unitStatuses(catalog, units);
  const words = cards.filter((c) => c.kind === 'word' && c.direction === 'ru-vi');
  const wordsKnown = words.filter((c) => c.fsrs.state === 2).length;
  // Heatmap 26 tuần gần nhất (cột = tuần, hàng = thứ).
  const map = new Map(activity.map((a) => [a.day, a]));
  const today = new Date();
  const start = new Date(today);
  start.setDate(start.getDate() - (7 * 25 + ((today.getDay() + 6) % 7)));
  const days: { k: string; min: number }[] = [];
  for (const d = new Date(start); d <= today; d.setDate(d.getDate() + 1)) {
    const k = dayKey(d);
    days.push({ k, min: Math.round((map.get(k)?.seconds ?? 0) / 60) });
  }
  const weeks = weeklyTotals(activity, today, 8);
  const maxXp = Math.max(1, ...weeks.map((w) => w.xp));
  const totalMin = Math.round(activity.reduce((a, x) => a + x.seconds, 0) / 60);

  return (
    <section class="stack">
      <div class={p.pageHead}>
        <h1>Tiến độ</h1>
        <p class={p.lead}>Mọi số liệu tính từ dữ liệu trên máy này.</p>
        <p>
          <LinkButton small href={href('/report')}>
            Xem báo cáo tuần
          </LinkButton>
        </p>
      </div>
      <div class={p.stats}>
        <div class={p.stat}>
          <span class={p.statValue}>{wordsKnown}</span>
          <span class={p.statLabel}>từ đã thuộc (trên {words.length} từ đang học)</span>
        </div>
        <div class={p.stat}>
          <span class={p.statValue}>{streak.days}</span>
          <span class={p.statLabel}>ngày liên tiếp (dài nhất: {bestStreak})</span>
        </div>
        <div class={p.stat}>
          <span class={p.statValue}>{totalMin}</span>
          <span class={p.statLabel}>phút đã học</span>
        </div>
      </div>

      <Card>
        <h2>Theo cấp</h2>
        <div class="stack" style={{ gap: 'var(--sp-3)' }}>
          {catalog.levels.map((l) => {
            const passed = l.units.filter((u) => statuses.get(u.id) === 'passed').length;
            return (
              <div key={l.id}>
                <div class="row" style={{ justifyContent: 'space-between' }}>
                  <span>{l.title}</span>
                  <span class={p.sub}>
                    {l.units.length ? `${passed}/${l.units.length} Unit` : 'đang bổ sung'}
                  </span>
                </div>
                <ProgressBar
                  value={l.units.length ? passed / l.units.length : 0}
                  label={`${l.title}: ${passed}/${l.units.length} Unit`}
                />
              </div>
            );
          })}
        </div>
      </Card>

      <Card>
        <h2>Điểm theo Unit</h2>
        {units.length === 0 ? (
          <p class="muted">Chưa có dữ liệu.</p>
        ) : (
          <div class="table-wrap">
            <table class="data-table">
              <caption>Điểm luyện tập và kiểm tra tốt nhất</caption>
              <thead>
                <tr>
                  <th scope="col">Unit</th>
                  <th scope="col">Đã xong</th>
                  <th scope="col">Luyện tập</th>
                  <th scope="col">Kiểm tra</th>
                </tr>
              </thead>
              <tbody>
                {units.map((u) => (
                  <tr key={u.unitId}>
                    <th scope="row">{u.unitId.toUpperCase()}</th>
                    <td>{u.done.length}/11 phần</td>
                    <td>{u.practiceBest ?? '—'}%</td>
                    <td>
                      {u.testBest ?? '—'}% {u.passed && <Badge tone="ok">đạt</Badge>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card>
        <h2>Lịch học 26 tuần</h2>
        <div
          class={p.heatmap}
          role="img"
          aria-label={`Lịch học: ${days.filter((d) => d.min > 0).length} ngày có học trong 26 tuần gần nhất`}
        >
          {days.map((d) => (
            <span
              key={d.k}
              title={`${d.k}: ${d.min} phút`}
              class={`${p.heatCell} ${d.min >= 30 ? p.heat3 : d.min >= 10 ? p.heat2 : d.min > 0 ? p.heat1 : ''}`}
            />
          ))}
        </div>
        <p class={p.sub}>Mỗi ô là một ngày; màu đậm hơn = học lâu hơn (1–9, 10–29, từ 30 phút).</p>
      </Card>

      <Card>
        <h2>XP 8 tuần gần nhất</h2>
        <div
          class={p.bars}
          role="img"
          aria-label={`XP theo tuần: ${weeks.map((w) => `tuần ${w.week}: ${w.xp}`).join(', ')}`}
        >
          {weeks.map((w) => (
            <div key={w.week} class={p.bar}>
              <span>{w.xp}</span>
              <span class={p.barFill} style={{ height: `${(w.xp / maxXp) * 100}%` }} />
              <span>{w.week.slice(5)}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h2>
          Huy hiệu ({Object.keys(badges.earned).length}/{BADGES.length})
        </h2>
        {Object.keys(badges.earned).length === 0 ? (
          <p class={p.sub}>
            Chưa có huy hiệu nào. Hoàn thành Unit đầu tiên để nhận huy hiệu đầu tiên.
          </p>
        ) : (
          <ul class={p.list}>
            {BADGES.filter((b) => badges.earned[b.id]).map((b) => (
              <li key={b.id} class={p.listItem}>
                <BadgeArt icon={b.icon} earned />
                <span class={p.listItemMain}>
                  <span class={p.title}>{b.label}</span>
                  <span class={p.sub}>Đạt ngày {viDate(badges.earned[b.id]!)}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
        <p>
          <LinkButton small href={href('/achievements')}>
            Xem tất cả huy hiệu, nhiệm vụ hôm nay
          </LinkButton>
        </p>
      </Card>
    </section>
  );
}
