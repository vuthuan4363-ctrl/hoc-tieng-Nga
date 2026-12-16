/** Sổ lỗi sai: gom các câu làm sai kèm giải thích; nút "Luyện lại". */
import { useState } from 'preact/hooks';
import type { Exercise } from '../../../content/schema';
import { RuText } from '../../components/RuText';
import { Badge, Button, Card, ErrorState, Loading } from '../../components/ui';
import { findExercise } from '../../lib/data';
import type { Mistake } from '../../lib/storage/types';
import { useProgressVersion, useStore } from '../../lib/store';
import { useAsync } from '../../lib/useAsync';
import { ExerciseRunner } from '../exercises/ExerciseRunner';
import p from '../pages.module.css';

function Retry({ mistakes, onClose }: { mistakes: Mistake[]; onClose: () => void }) {
  const st = useAsync(
    async () =>
      (await Promise.all(mistakes.map((m) => findExercise(m.exerciseId, m.unitId)))).filter(
        (e): e is Exercise => !!e,
      ),
    [],
  );
  if (st.status === 'loading') return <Loading />;
  if (st.status === 'error') return <ErrorState onRetry={st.reload} />;
  const unitId = mistakes[0]?.unitId ?? null;
  return (
    <div class="stack">
      <ExerciseRunner
        exercises={st.data}
        bucket={unitId ? unitId.split('-')[0]! : 'common'}
        unitId={unitId}
        label="Luyện lại"
      />
      <Button onClick={onClose}>Về Sổ lỗi sai</Button>
    </div>
  );
}

export default function MistakesPage() {
  const store = useStore();
  const v = useProgressVersion();
  const [retry, setRetry] = useState<Mistake[] | null>(null);
  const [showFixed, setShowFixed] = useState(false);
  const st = useAsync(() => store.listMistakes(), [retry === null ? v : -1]);

  if (retry) return <Retry mistakes={retry} onClose={() => setRetry(null)} />;

  return (
    <section class="stack">
      <div class={p.pageHead}>
        <h1>Sổ lỗi sai</h1>
        <p class={p.lead}>
          Mọi câu bạn từng làm sai, kèm giải thích. Làm đúng lại thì câu được đánh dấu «đã sửa».
        </p>
      </div>
      {st.status === 'loading' && <Loading />}
      {st.status === 'error' && <ErrorState onRetry={st.reload} />}
      {st.status === 'ok' &&
        (() => {
          const open = st.data.filter((m) => !m.fixed).sort((a, b) => b.lastAt - a.lastAt);
          const fixed = st.data.filter((m) => m.fixed);
          const list = showFixed ? [...open, ...fixed] : open;
          return (
            <>
              <div class="row">
                <Button
                  variant="primary"
                  disabled={open.length === 0}
                  onClick={() => setRetry(open.slice(0, 20))}
                >
                  Luyện lại {Math.min(open.length, 20)} câu
                </Button>
                {fixed.length > 0 && (
                  <Button aria-pressed={showFixed} onClick={() => setShowFixed((x) => !x)}>
                    {showFixed ? 'Ẩn câu đã sửa' : `Hiện ${fixed.length} câu đã sửa`}
                  </Button>
                )}
              </div>
              {list.length === 0 ? (
                <Card>
                  <p>Chưa có lỗi sai nào cần luyện. Tuyệt vời!</p>
                </Card>
              ) : (
                <ul class={p.list}>
                  {list.map((m) => (
                    <li key={m.id} class={p.listItem} style={{ alignItems: 'flex-start' }}>
                      <div class={p.listItemMain}>
                        <div class="row">
                          {m.fixed ? (
                            <Badge tone="ok">đã sửa</Badge>
                          ) : (
                            <Badge tone="warn">sai {m.count} lần</Badge>
                          )}
                          <span class={p.sub}>{m.unitId ? m.unitId.toUpperCase() : 'Bài mẫu'}</span>
                        </div>
                        <span>
                          Bạn trả lời: <RuText text={m.lastAnswer || '(bỏ trống)'} />
                        </span>
                        <span>
                          Đáp án: <RuText text={m.expected} />
                        </span>
                        {m.explanation && <RuText as="p" text={m.explanation} class={p.sub} />}
                        <div>
                          <Button small onClick={() => setRetry([m])}>
                            Luyện lại
                          </Button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </>
          );
        })()}
    </section>
  );
}
