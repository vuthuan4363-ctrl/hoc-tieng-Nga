import { Flame, Repeat, Target, Trophy } from 'lucide-preact';
import {
  Badge,
  Card,
  ErrorState,
  LinkButton,
  Loading,
  Note,
  ProgressBar,
} from '../../components/ui';
import { href } from '../../app/router';
import { computeStreak, dayKey } from '../../lib/activity';
import { nextPart, nextUnit } from '../../lib/course';
import { loadCatalog } from '../../lib/data';
import { buildTodayQueue } from '../../lib/srs';
import { shouldRemindBackup } from '../../lib/storage/backup';
import { useProgressVersion, useSettings, useStore } from '../../lib/store';
import { useAsync } from '../../lib/useAsync';
import { PART_LABELS } from '../lessons/parts';
import p from '../pages.module.css';

export default function HomePage() {
  const store = useStore();
  const settings = useSettings();
  const v = useProgressVersion();
  const st = useAsync(async () => {
    const [catalog, units, cards, mistakes, activity, lastBackupAt] = await Promise.all([
      loadCatalog(),
      store.listUnits(),
      store.listCards(),
      store.listMistakes(),
      store.listActivity(),
      store.getMeta<number>('lastBackupAt'),
    ]);
    return { catalog, units, cards, mistakes, activity, lastBackupAt };
  }, [v]);

  if (st.status === 'loading') return <Loading />;
  if (st.status === 'error') return <ErrorState onRetry={st.reload} />;
  const { catalog, units, cards, mistakes, activity, lastBackupAt } = st.data;
  const now = Date.now();
  const today = activity.find((a) => a.day === dayKey(new Date()));
  const minutes = Math.floor((today?.seconds ?? 0) / 60);
  const streak = computeStreak(activity, new Date());
  const queue = buildTodayQueue({ cards, mistakes, now, newLimit: settings.newPerDay });
  const next = nextUnit(catalog, units);
  const nextProg = next ? units.find((u) => u.unitId === next.id) : undefined;
  const fresh = units.length === 0 && cards.length === 0;
  const remind = shouldRemindBackup({ cards, units, activity }, lastBackupAt, now);
  const wordsKnown = cards.filter(
    (c) => c.kind === 'word' && c.direction === 'ru-vi' && c.fsrs.state === 2,
  ).length;

  return (
    <section class="stack">
      <div class={p.pageHead}>
        <h1>Hôm nay học gì?</h1>
        <p class={p.lead}>
          {fresh
            ? 'Chào bạn! Bắt đầu từ Unit đầu tiên — mọi tiến độ chỉ lưu trên máy này, không cần tài khoản.'
            : streak.todayDone
              ? 'Bạn đã học hôm nay. Giữ nhịp nhé!'
              : 'Một buổi ngắn mỗi ngày hiệu quả hơn một buổi dài mỗi tuần.'}
        </p>
      </div>

      <Card>
        <div class={p.vocabHead}>
          <Target size={20} aria-hidden="true" />
          <h2 style={{ margin: 0, fontSize: 'var(--fs-lg)' }}>Mục tiêu ngày</h2>
        </div>
        <p>
          {minutes} / {settings.dailyGoalMin} phút{minutes >= settings.dailyGoalMin && ' — đã đạt!'}
        </p>
        <ProgressBar
          value={Math.min(1, minutes / settings.dailyGoalMin)}
          label="Tiến độ mục tiêu ngày"
        />
      </Card>

      <div class={p.stats}>
        <div class={p.stat}>
          <span class={p.statValue}>
            <Flame size={20} aria-hidden="true" /> {streak.days}
          </span>
          <span class={p.statLabel}>
            ngày liên tiếp
            {streak.frozen.length > 0 && ` (đã dùng ${streak.frozen.length} ngày đóng băng)`}
          </span>
        </div>
        <div class={p.stat}>
          <span class={p.statValue}>
            <Trophy size={20} aria-hidden="true" /> {today?.xp ?? 0}
          </span>
          <span class={p.statLabel}>XP hôm nay</span>
        </div>
        <div class={p.stat}>
          <span class={p.statValue}>{wordsKnown}</span>
          <span class={p.statLabel}>từ đã thuộc</span>
        </div>
      </div>

      {next ? (
        <Card>
          <p class={p.sub}>
            {nextProg ? 'Học tiếp' : 'Bài tiếp theo'} · {next.level.toUpperCase()} · Unit{' '}
            {next.order}
          </p>
          <h2 style={{ fontSize: 'var(--fs-lg)' }}>
            <span lang="ru">{next.titleRu}</span> — {next.titleVi}
          </h2>
          {nextProg && <p class="muted">Phần tiếp theo: {PART_LABELS[nextPart(nextProg)]}</p>}
          <LinkButton variant="primary" block href={href(`/unit/${next.id}/${nextPart(nextProg)}`)}>
            {nextProg ? 'Học tiếp' : 'Bắt đầu'}
          </LinkButton>
        </Card>
      ) : (
        <Card>
          <h2 style={{ fontSize: 'var(--fs-lg)' }}>Bạn đã hoàn thành mọi Unit hiện có</h2>
          <p>
            Nội dung các cấp tiếp theo đang được bổ sung. Trong lúc chờ, hãy ôn tập và luyện lại các
            câu sai.
          </p>
        </Card>
      )}

      <Card>
        <div class={p.vocabHead}>
          <Repeat size={20} aria-hidden="true" />
          <h2 style={{ margin: 0, fontSize: 'var(--fs-lg)' }}>Ôn hôm nay</h2>
          {queue.length > 0 && <Badge>{queue.length}</Badge>}
        </div>
        <p>
          {queue.length > 0
            ? `${queue.length} mục đang chờ: thẻ đến hạn, từ mới và câu đã làm sai.`
            : 'Không có gì đến hạn. Học bài mới để có thêm thẻ ôn.'}
        </p>
        <div class="row">
          <LinkButton href={href('/review')} variant={queue.length > 0 ? 'primary' : 'secondary'}>
            Ôn ngay
          </LinkButton>
          <LinkButton href={href('/mistakes')}>
            Sổ lỗi sai ({mistakes.filter((m) => !m.fixed).length})
          </LinkButton>
        </div>
      </Card>

      {remind && (
        <Note tone="warn" title="Nên sao lưu tiến độ">
          Tiến độ của bạn chỉ nằm trên trình duyệt này. Hãy xuất file sao lưu hoặc mã chuyển máy để
          không mất dữ liệu. <a href={href('/settings', { tab: 'backup' })}>Sao lưu ngay</a>
        </Note>
      )}

      <Note tone="info" title="Lộ trình cá nhân hoá">
        Bài kiểm tra xếp lớp và lộ trình theo mục tiêu (thời hạn, số phút mỗi ngày) sẽ có ở giai
        đoạn tiếp theo. Hiện bạn có thể học lần lượt từng Unit.
      </Note>
    </section>
  );
}
