/** Thư viện minh hoạ đủ 16 dạng bài tập dùng chung (mục 5). */
import { useState } from 'preact/hooks';
import type { Exercise, ExerciseType } from '../../../content/schema';
import { Button, Card, ErrorState, Loading } from '../../components/ui';
import { loadDemo, loadUnit } from '../../lib/data';
import { recordExercise } from '../../lib/progress';
import { useAsync } from '../../lib/useAsync';
import { ExerciseView, TYPE_LABELS } from '../exercises/ExerciseView';
import p from '../pages.module.css';

export default function DemoPage() {
  const st = useAsync(async () => {
    const [demo, unit] = await Promise.all([loadDemo(), loadUnit('a1', 'a1-01')]);
    const pool: { ex: Exercise; unitId: string | null }[] = [
      ...[
        ...unit.practice,
        ...unit.listening.exercises,
        ...unit.writing.exercises,
        ...unit.summary.test,
      ].map((ex) => ({ ex, unitId: unit.id })),
      ...demo.exercises.map((ex) => ({ ex, unitId: null })),
    ];
    const byType = new Map<ExerciseType, { ex: Exercise; unitId: string | null }>();
    for (const x of pool) if (!byType.has(x.ex.type)) byType.set(x.ex.type, x);
    return { demo, byType };
  }, []);
  const [round, setRound] = useState(0);
  if (st.status === 'loading') return <Loading />;
  if (st.status === 'error') return <ErrorState onRetry={st.reload} />;
  const { demo, byType } = st.data;
  return (
    <section class="stack">
      <div class={p.pageHead}>
        <h1>{demo.title}</h1>
        <p class={p.lead}>{demo.description}</p>
      </div>
      <Button onClick={() => setRound((r) => r + 1)}>Làm lại tất cả</Button>
      {(Object.keys(TYPE_LABELS) as ExerciseType[]).map((type) => {
        const x = byType.get(type);
        return (
          <Card key={`${type}-${round}`}>
            <h2 style={{ fontSize: 'var(--fs-md)' }} class="muted">
              {TYPE_LABELS[type]}
            </h2>
            {x ? (
              <ExerciseView
                ex={x.ex}
                bucket={x.unitId ? 'a1' : 'common'}
                onDone={(o) =>
                  void recordExercise(
                    { ...o, exercise: x.ex },
                    { unitId: x.unitId, source: x.unitId ? 'unit' : 'demo' },
                  )
                }
              />
            ) : (
              <p>Chưa có bài mẫu cho dạng này.</p>
            )}
          </Card>
        );
      })}
    </section>
  );
}
