import { CheckCircle2, Download, GraduationCap, Lock, PlayCircle } from 'lucide-preact';
import { useEffect, useState } from 'preact/hooks';
import type { CatalogLevel } from '../../../content/schema';
import { href } from '../../app/router';
import { Badge, Button, Card, ErrorState, Loading, ProgressBar } from '../../components/ui';
import { nextPart, unitPercent, unitStatuses, type UnitStatus } from '../../lib/course';
import { downloadLevel, isLevelCached, loadCatalog } from '../../lib/data';
import type { UnitProgress } from '../../lib/storage/types';
import { useProgressVersion, useStore } from '../../lib/store';
import { loadPlanData } from '../../lib/plan-state';
import { useAsync } from '../../lib/useAsync';
import { PlanPanel } from '../plan/PlanPanel';
import p from '../pages.module.css';
import { noBreakHyphens } from '../../lib/nobr';

function OfflineButton({ level }: { level: CatalogLevel }) {
  const [state, setState] = useState<
    'idle' | 'checking' | 'done' | 'error' | { done: number; total: number }
  >('checking');
  useEffect(() => {
    isLevelCached(level.id).then(
      (ok) => setState(ok ? 'done' : 'idle'),
      () => setState('idle'),
    );
  }, [level.id]);
  if (state === 'checking') return null;
  if (state === 'done')
    return (
      <p class={p.sub}>
        <CheckCircle2 size={16} aria-hidden="true" /> Đã tải để học offline
      </p>
    );
  const busy = typeof state === 'object';
  return (
    <div class="stack" style={{ gap: 'var(--sp-2)' }}>
      <Button
        small
        disabled={busy}
        onClick={async () => {
          try {
            setState({ done: 0, total: 1 });
            await downloadLevel(level.id, (done, total) => setState({ done, total }));
            setState('done');
          } catch {
            setState('error');
          }
        }}
      >
        <Download size={18} aria-hidden="true" /> Tải cấp {level.id.toUpperCase()} để học offline
      </Button>
      {busy && (
        <ProgressBar
          value={state.done / state.total}
          label={`Đang tải ${state.done}/${state.total} tệp`}
        />
      )}
      {state === 'error' && <p role="alert">Tải không thành công. Kiểm tra kết nối rồi thử lại.</p>}
    </div>
  );
}

const STATUS_ICON: Record<UnitStatus, typeof Lock> = {
  locked: Lock,
  open: PlayCircle,
  passed: CheckCircle2,
};
const STATUS_TEXT: Record<UnitStatus, string> = {
  locked: 'Đang khoá',
  open: 'Đang mở',
  passed: 'Đã đạt',
};

export default function LearnPage() {
  const store = useStore();
  const v = useProgressVersion();
  const st = useAsync(async () => {
    const [catalog, units, plan] = await Promise.all([
      loadCatalog(),
      store.listUnits(),
      loadPlanData(),
    ]);
    return { catalog, units, plan };
  }, [v]);
  if (st.status === 'loading') return <Loading />;
  if (st.status === 'error') return <ErrorState onRetry={st.reload} />;
  const { catalog, units } = st.data;
  const statuses = unitStatuses(catalog, units);
  const prog = new Map<string, UnitProgress>(units.map((u) => [u.unitId, u]));

  return (
    <section class="stack">
      <div class={p.pageHead}>
        <h1>Lộ trình học</h1>
        <p class={p.lead}>
          Bảy cấp theo khung CEFR và kỳ thi ТРКИ. Đạt ≥ 80% bài kiểm tra cuối Unit để mở Unit tiếp
          theo; Unit đang khoá vẫn xem trước được và có thể làm bài kiểm tra để vượt qua.
        </p>
      </div>
      <PlanPanel data={st.data.plan} onChanged={st.reload} />
      <h2 style={{ marginTop: 'var(--sp-4)' }}>Tất cả bài học</h2>
      {catalog.levels.map((L) => {
        const passed = L.units.filter((u) => statuses.get(u.id) === 'passed').length;
        return (
          <Card key={L.id} class={p.levelCard} data-level={L.id}>
            <section aria-labelledby={`lvl-${L.id}`} class="stack" style={{ gap: 'var(--sp-3)' }}>
              <div>
                <h2 id={`lvl-${L.id}`} style={{ marginBottom: 'var(--sp-1)' }}>
                  <span class={p.lvlPill} aria-hidden="true">
                    {L.id.toUpperCase()}
                  </span>{' '}
                  {L.title}
                </h2>
                <p class={p.sub}>
                  {L.exam !== '—' && (
                    <>
                      <span lang="ru">{L.exam}</span> ·{' '}
                    </>
                  )}
                  khoảng {L.vocabTarget.toLocaleString('vi-VN')} từ
                </p>
                <p>{L.canDo}</p>
              </div>
              {L.units.length === 0 ? (
                <p class="muted">Nội dung cấp này đang được bổ sung.</p>
              ) : (
                <>
                  <ProgressBar
                    value={passed / L.units.length}
                    label={`Cấp ${L.id.toUpperCase()}: đạt ${passed}/${L.units.length} Unit`}
                  />
                  {L.unitsPlanned > L.units.length && (
                    <p class={p.sub}>
                      Đã có {L.units.length}/{L.unitsPlanned} Unit; các Unit còn lại đang được bổ
                      sung.
                    </p>
                  )}
                  <ul class={p.list}>
                    {L.units.map((u) => {
                      const s = statuses.get(u.id) ?? 'locked';
                      const Icon = STATUS_ICON[s];
                      const up = prog.get(u.id);
                      const target =
                        s === 'locked' ? `/unit/${u.id}/goals` : `/unit/${u.id}/${nextPart(up)}`;
                      return (
                        <li key={u.id}>
                          <a class={`${p.listItem} ${p.linkItem}`} href={href(target)}>
                            <span class={`${p.unitIcon} ${p[`unit_${s}`]}`} aria-hidden="true">
                              <Icon size={22} />
                            </span>
                            <span class={p.listItemMain}>
                              <span class={p.title}>
                                Unit {u.order}: <span lang="ru">{noBreakHyphens(u.titleRu)}</span> —{' '}
                                {u.titleVi}
                              </span>
                              <span class={p.sub}>
                                {STATUS_TEXT[s]} · {u.minutes} phút · {u.vocabCount} từ ·{' '}
                                {u.exerciseCount} bài tập
                                {up && ` · ${unitPercent(up)}%`}
                                {s === 'locked' && ' · bấm để xem trước hoặc kiểm tra vượt cấp'}
                              </span>
                            </span>
                            {up?.testBest != null && (
                              <Badge tone={up.passed ? 'ok' : undefined}>{up.testBest}%</Badge>
                            )}
                          </a>
                        </li>
                      );
                    })}
                    {L.mockExam && (
                      <li>
                        <a class={`${p.listItem} ${p.linkItem}`} href={href(`/exam/${L.id}`)}>
                          <span class={`${p.unitIcon} ${p.unit_open}`} aria-hidden="true">
                            <GraduationCap size={22} />
                          </span>
                          <span class={p.listItemMain}>
                            <span class={p.title}>
                              Thi thử <span lang="ru">{L.exam}</span>
                            </span>
                            <span class={p.sub}>
                              5 phần theo định dạng ТРКИ: từ vựng – ngữ pháp, đọc, nghe, viết, nói
                            </span>
                          </span>
                        </a>
                      </li>
                    )}
                  </ul>
                  <OfflineButton level={L} />
                </>
              )}
            </section>
          </Card>
        );
      })}
    </section>
  );
}
