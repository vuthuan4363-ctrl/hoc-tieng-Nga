/** Trang chủ «Hôm nay» theo mockup: cột trái là việc chính, cột phải là thông tin hỗ trợ. */
import type { Catalog, DictEntry } from '../../../content/schema';
import { href } from '../../app/router';
import { Card, CardTitle, ErrorState, LinkButton, Loading, Note } from '../../components/ui';
import { dayKey } from '../../lib/activity';
import { nextUnit, unitStatuses } from '../../lib/course';
import { loadCatalog, loadDictEntries } from '../../lib/data';
import { cyrb53 } from '../../lib/hash';
import { GENDER_VI, POS_VI } from '../../lib/morph-labels';
import { buildTodayQueue } from '../../lib/srs';
import { shouldRemindBackup } from '../../lib/storage/backup';
import type { UnitProgress } from '../../lib/storage/types';
import { useProgressVersion, useSettings, useStore } from '../../lib/store';
import { loadPlanData } from '../../lib/plan-state';
import { lastWeekKey, weekTotals } from '../../lib/report';
import { useAsync } from '../../lib/useAsync';
import { TodayCard, todaySession } from '../plan/TodayCard';
import { dayGoalMinutes } from '../achievements/data';
import { QuestList } from '../achievements/QuestList';
import { ensureQuests } from '../../lib/motivationStore';
import { GoalCard, HeroCard, PathList, ReviewCard, WordOfDay, type PathStep } from './widgets';
import s from './Home.module.css';

export function greeting(d: Date, name: string): string {
  const h = d.getHours();
  const part =
    h >= 4 && h < 11
      ? 'buổi sáng'
      : h < 13 && h >= 11
        ? 'buổi trưa'
        : h >= 13 && h < 18
          ? 'buổi chiều'
          : 'buổi tối';
  return `Chào ${part}${name.trim() ? `, ${name.trim()}` : ''}`;
}

/** Mốc lộ trình theo cấp từ danh mục và tiến độ thật. */
export function pathSteps(catalog: Catalog, units: UnitProgress[]): PathStep[] {
  const st = unitStatuses(catalog, units);
  const next = nextUnit(catalog, units);
  const out: PathStep[] = [];
  for (const L of catalog.levels) {
    const total = L.units.length;
    // Cấp chưa có nội dung vẫn hiện đủ (tới C2) để người học thấy cả chặng đường.
    if (total === 0) {
      out.push({
        level: L.id,
        title: L.title.replace(/^[A-C][0-2] — /, ''),
        sub: 'Nội dung đang được bổ sung',
        pct: null,
        state: 'todo',
      });
      continue;
    }
    const passed = L.units.filter((u) => st.get(u.id) === 'passed').length;
    const isNow = next?.level === L.id;
    out.push({
      level: L.id,
      title:
        L.title.replace(/^[A-C][0-2] — /, '') +
        (L.exam !== '—' ? ` · ${L.exam.replace(/^ТРКИ /, '').split(' ')[0]}` : ''),
      sub: `Đạt ${passed}/${total} Unit`,
      pct: Math.round((passed / total) * 100),
      state: passed === total ? 'done' : isNow ? 'now' : 'todo',
    });
  }
  return out;
}

/** Chọn từ của ngày cố định theo ngày, trong các cấp người học đang/đã học. */
export function pickWordOfDay(all: DictEntry[], levels: string[], day: string): DictEntry | null {
  const pool = all.filter(
    (e) => levels.includes(e.level) && e.examples.length > 0 && e.pos !== 'phrase',
  );
  const list = pool.length ? pool : all.filter((e) => e.examples.length > 0);
  if (!list.length) return null;
  return list[cyrb53(day) % list.length] ?? null;
}

export function entryInfo(e: DictEntry): string {
  const bits = [POS_VI[e.pos] ?? e.pos];
  if (e.gender) bits[0] += ` ${GENDER_VI[e.gender]}`;
  if (e.forms?.nomPl) bits.push(`số nhiều: ${e.forms.nomPl}`);
  if (e.aspect) bits.push(e.aspect === 'pf' ? 'thể hoàn thành' : 'thể chưa hoàn thành');
  return bits.join(' · ');
}

/** Các cấp lấy «từ của ngày»: cấp của những Unit đã học và cấp của Unit kế tiếp. */
export function levelsForWordOfDay(catalog: Catalog, units: UnitProgress[]): string[] {
  const next = nextUnit(catalog, units);
  return [...new Set([...units.map((u) => u.level), next?.level ?? catalog.levels[0]?.id ?? 'a1'])];
}

export default function HomePage() {
  const store = useStore();
  const settings = useSettings();
  const v = useProgressVersion();
  const st = useAsync(async () => {
    const [catalog, units, cards, mistakes, activity, lastBackupAt, plan, reportSeen] =
      await Promise.all([
        loadCatalog(),
        store.listUnits(),
        store.listCards(),
        store.listMistakes(),
        store.listActivity(),
        store.getMeta<number>('lastBackupAt'),
        loadPlanData(),
        store.getMeta<string>('reportSeen'),
      ]);
    const quests = await ensureQuests(store, {
      catalog,
      units,
      cards,
      dailyGoalMin: dayGoalMinutes(plan, settings),
    });
    return { catalog, units, cards, mistakes, activity, lastBackupAt, plan, reportSeen, quests };
  }, [v]);
  // «Từ của ngày» chỉ cần danh sách từ của các cấp đang học, không cần bảng dạng từ (nặng, làm chậm trang chủ).
  const wodLevels =
    st.status === 'ok' ? levelsForWordOfDay(st.data.catalog, st.data.units).join(',') : '';
  const dict = useAsync(
    () => (wodLevels ? loadDictEntries(wodLevels.split(',')) : Promise.resolve([])),
    [wodLevels],
  );

  if (st.status === 'loading') return <Loading />;
  if (st.status === 'error') return <ErrorState onRetry={st.reload} />;
  const { catalog, units, cards, mistakes, activity, lastBackupAt, plan, reportSeen, quests } =
    st.data;
  const now = Date.now();
  const todayK = dayKey(new Date());
  const today = activity.find((a) => a.day === todayK);
  const minutes = Math.floor((today?.seconds ?? 0) / 60);
  const goal = settings.dailyGoalMin;
  const queue = buildTodayQueue({ cards, mistakes, now, newLimit: settings.newPerDay });
  const words = queue.filter((q) => q.kind === 'card' && q.card.kind === 'word').length;
  const grammar = queue.filter((q) => q.kind === 'card' && q.card.kind !== 'word').length;
  const wrong = queue.filter((q) => q.kind === 'mistake').length;
  const next = nextUnit(catalog, units);
  const nextProg = next ? units.find((u) => u.unitId === next.id) : undefined;
  const remind = shouldRemindBackup({ cards, units, activity }, lastBackupAt, now);
  const steps = pathSteps(catalog, units);
  const learnedLevels = levelsForWordOfDay(catalog, units);
  const wod = dict.status === 'ok' ? pickWordOfDay(dict.data, learnedLevels, todayK) : null;
  const session = todaySession(plan, {
    dueCards: words + grammar,
    openMistakes: wrong,
    minutesDoneToday: minutes,
  });
  // Có lộ trình thì mục tiêu ngày lấy theo quỹ thời gian của lộ trình.
  const dayGoal = plan.state.goal ? plan.state.goal.budget.minutesPerDay : goal;
  const left = Math.max(0, dayGoal - minutes);
  // Tuần mới: mời xem báo cáo tuần trước (chỉ là thẻ trong app, không phải thông báo).
  const lastWeek = lastWeekKey();
  const lastWeekTotals = weekTotals(activity, lastWeek);
  const showReport = reportSeen !== lastWeek && lastWeekTotals.activeDays > 0;

  return (
    <section>
      <div class={s.hello}>
        <div>
          <h1>{greeting(new Date(), settings.displayName)}</h1>
          <p>
            {left > 0
              ? `Còn ${left} phút nữa là đạt mục tiêu hôm nay.`
              : 'Bạn đã đạt mục tiêu hôm nay. Giữ nhịp nhé!'}
          </p>
        </div>
      </div>
      <div class={s.grid}>
        <div class={s.col}>
          {/* Đã có lộ trình: «Hôm nay học gì» là việc chính. Chưa có: bài tiếp theo lên trước để tên bài và
              nút Bắt đầu nằm trong màn hình đầu tiên, lời mời lập lộ trình đứng ngay sau. */}
          {plan.state.goal && <TodayCard data={plan} session={session} />}
          {next ? (
            <HeroCard
              unit={next}
              progress={nextProg}
              label={nextProg ? 'Đang học' : 'Bài tiếp theo'}
            />
          ) : (
            <Card>
              <CardTitle>Bạn đã hoàn thành mọi Unit hiện có</CardTitle>
              <p>
                Nội dung các cấp tiếp theo đang được bổ sung. Trong lúc chờ, hãy ôn tập và luyện lại
                các câu sai.
              </p>
            </Card>
          )}
          {!plan.state.goal && <TodayCard data={plan} session={session} />}
          <div class={s.duo}>
            <GoalCard minutes={minutes} goal={dayGoal} activity={activity} />
            <ReviewCard words={words} grammar={grammar} mistakes={wrong} />
          </div>
          <Card aria-labelledby="quests-card-h">
            <CardTitle id="quests-card-h">Nhiệm vụ hôm nay</CardTitle>
            <QuestList quests={quests} today={today} />
            <LinkButton small variant="secondary" href={href('/achievements')}>
              Xem thành tích
            </LinkButton>
          </Card>
          {showReport && (
            <Card aria-labelledby="report-card-h">
              <CardTitle id="report-card-h">Báo cáo tuần trước</CardTitle>
              <p>
                Bạn học {lastWeekTotals.minutes} phút trong {lastWeekTotals.activeDays} ngày. Xem
                điểm theo kỹ năng, lỗi hay gặp và gợi ý cho tuần này.
              </p>
              <LinkButton small variant="secondary" href={href('/report')}>
                Xem báo cáo
              </LinkButton>
            </Card>
          )}
          {remind && (
            <Note tone="warn" title="Nên sao lưu tiến độ">
              Tiến độ của bạn chỉ nằm trên trình duyệt này. Hãy xuất file sao lưu hoặc mã chuyển máy
              để không mất dữ liệu. <a href={href('/settings', { tab: 'backup' })}>Sao lưu ngay</a>
            </Note>
          )}
        </div>
        <div class={s.col}>
          <Card>
            <CardTitle>Lộ trình của bạn</CardTitle>
            <PathList steps={steps} />
            <div class={s.plan}>
              <p>
                <strong>Học theo thứ tự Unit.</strong> Đạt ≥ 80% bài kiểm tra cuối Unit để mở Unit
                tiếp theo.
              </p>
              <LinkButton small variant="secondary" href={href('/path')}>
                Xem lộ trình
              </LinkButton>
            </div>
          </Card>
          {wod && <WordOfDay entry={wod} info={entryInfo(wod)} />}
        </div>
      </div>
    </section>
  );
}
