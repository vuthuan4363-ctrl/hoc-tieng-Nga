/**
 * Bài kiểm tra ngắn cuối tuần (CLAUDE.md mục 15.4): ~8 câu lấy từ bài kiểm tra cuối các Unit
 * của tuần. Điểm theo kỹ năng được planner dùng để tăng tỉ lệ luyện kỹ năng yếu ở tuần sau (15.5).
 */
import { useState } from 'preact/hooks';
import type { Exercise, Level } from '../../../content/schema';
import type { PageProps } from '../../app/routes';
import { href } from '../../app/router';
import { Card, ErrorState, LinkButton, Loading, Note, PageHead } from '../../components/ui';
import { loadUnit, levelOfUnit } from '../../lib/data';
import { cyrb53 } from '../../lib/hash';
import { checkpointKey, loadPlanData, type CheckpointResult } from '../../lib/plan-state';
import type { PlanSkill } from '../../lib/planner/types';
import { notifyProgress, useStore } from '../../lib/store';
import { useAsync } from '../../lib/useAsync';
import { ExerciseRunner } from '../exercises/ExerciseRunner';
import type { Outcome } from '../exercises/shared';

export const CHECKPOINT_SIZE = 8;
const NOT_AUTO = new Set(['writing', 'speaking']);

const SKILL_OF: Record<Exercise['skill'], PlanSkill> = {
  vocab: 'vocab',
  grammar: 'grammar',
  pronunciation: 'listening',
  listening: 'listening',
  reading: 'reading',
  writing: 'writing',
  speaking: 'speaking',
};

/** Điểm trung bình (0–100) theo kỹ năng. */
export function skillScores(
  exs: Exercise[],
  outcomes: Outcome[],
): Partial<Record<PlanSkill, number>> {
  const acc = new Map<PlanSkill, number[]>();
  exs.forEach((ex, i) => {
    const k = SKILL_OF[ex.skill];
    acc.set(k, [...(acc.get(k) ?? []), (outcomes[i]?.score ?? 0) * 100]);
  });
  return Object.fromEntries(
    [...acc].map(([k, v]) => [k, Math.round(v.reduce((a, b) => a + b, 0) / v.length)]),
  );
}

/** Chọn câu cố định theo tuần, trải đều các Unit. */
export function pickCheckpoint(
  pool: Exercise[][],
  seed: string,
  size = CHECKPOINT_SIZE,
): Exercise[] {
  const lists = pool.map((xs) =>
    xs
      .filter((x) => !NOT_AUTO.has(x.type))
      .map((x) => ({ x, k: cyrb53(`${seed}|${x.id}`) }))
      .sort((a, b) => a.k - b.k)
      .map((y) => y.x),
  );
  const out: Exercise[] = [];
  for (let r = 0; out.length < size && lists.some((l) => l.length > r); r++)
    for (const l of lists) if (l[r] && out.length < size) out.push(l[r]!);
  return out;
}

export default function CheckpointPage({ route }: PageProps) {
  const store = useStore();
  const week = Number(route.query.get('week') ?? '-1');
  const [done, setDone] = useState<CheckpointResult | null>(null);
  const st = useAsync(async () => {
    const data = await loadPlanData();
    const plan = data.state.plan;
    const w = plan?.weeks.find((x) => x.index === week);
    if (!plan || !w) return null;
    let ids = w.units.filter((id) =>
      data.catalog.levels.some((L) => L.units.some((u) => u.id === id)),
    );
    if (!ids.length)
      ids = data.units
        .filter((u) => u.passed)
        .map((u) => u.unitId)
        .slice(-2);
    if (!ids.length) return { plan, w, level: 'a0' as Level, exercises: [] as Exercise[] };
    // Một bộ âm thanh mỗi lần chạy: lấy cấp xuất hiện nhiều nhất.
    const count = new Map<Level, number>();
    for (const id of ids) count.set(levelOfUnit(id), (count.get(levelOfUnit(id)) ?? 0) + 1);
    const level = [...count].sort((a, b) => b[1] - a[1])[0]![0];
    const units = await Promise.all(
      ids.filter((id) => levelOfUnit(id) === level).map((id) => loadUnit(level, id)),
    );
    const exercises = pickCheckpoint(
      units.map((u) => u.summary.test),
      `${plan.id}|${w.index}`,
    );
    return { plan, w, level, exercises };
  }, [week]);

  if (st.status === 'loading') return <Loading />;
  if (st.status === 'error') return <ErrorState onRetry={st.reload} />;
  if (!st.data)
    return (
      <section class="stack">
        <PageHead title="Kiểm tra cuối tuần" />
        <Note tone="info" title="Không tìm thấy tuần này">
          Lộ trình có thể đã được sinh lại. <a href={href('/path')}>Về trang Lộ trình</a>
        </Note>
      </section>
    );
  const { plan, w, level, exercises } = st.data;
  return (
    <section class="stack" style={{ maxWidth: 'var(--content-w)', marginInline: 'auto' }}>
      <PageHead
        title={`Kiểm tra cuối tuần ${w.index + 1}`}
        lead="Khoảng 5 phút, lấy từ các bài của tuần. Kết quả giúp lộ trình tăng luyện tập cho kỹ năng còn yếu ở tuần sau."
      />
      {exercises.length === 0 ? (
        <Note tone="info" title="Chưa có bài để kiểm tra">
          Tuần này chưa có Unit nào có nội dung. Hãy học bài và ôn tập theo lộ trình.
        </Note>
      ) : done ? (
        <Card>
          <div class="stack" style={{ gap: 'var(--sp-3)' }}>
            <h2>Đã lưu kết quả: {done.percent}%</h2>
            <p>
              {done.percent >= 70
                ? 'Tốt lắm! Lộ trình tuần sau giữ nhịp hiện tại.'
                : 'Tuần sau lộ trình sẽ dành thêm thời gian cho phần bạn còn yếu.'}
            </p>
            <LinkButton variant="primary" href={href('/path')}>
              Về Lộ trình
            </LinkButton>
          </div>
        </Card>
      ) : (
        <ExerciseRunner
          exercises={exercises}
          bucket={level}
          unitId={null}
          label="Kiểm tra cuối tuần"
          intro={`${exercises.length} câu từ các bài của tuần ${w.index + 1}.`}
          onComplete={(percent, outcomes) => {
            const r: CheckpointResult = {
              at: Date.now(),
              percent,
              scores: skillScores(exercises, outcomes),
            };
            void store.setMeta(checkpointKey(plan.id, w.index), r).then(() => {
              setDone(r);
              notifyProgress();
            });
          }}
        />
      )}
    </section>
  );
}
