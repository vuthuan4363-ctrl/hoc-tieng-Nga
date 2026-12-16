/** Chạy một loạt bài tập lần lượt; ghi kết quả, sổ lỗi sai và trả về điểm. */
import { useEffect, useRef, useState } from 'preact/hooks';
import type { Exercise } from '../../../content/schema';
import { Button, Card, ProgressBar } from '../../components/ui';
import { t } from '../../lib/i18n';
import { recordExercise } from '../../lib/progress';
import { ExerciseView } from './ExerciseView';
import type { Outcome } from './shared';

interface Props {
  exercises: Exercise[];
  bucket: string;
  unitId: string | null;
  source?: 'unit' | 'demo';
  /** Gọi khi làm xong cả loạt, với điểm phần trăm. */
  onComplete?: (percent: number, outcomes: Outcome[]) => void;
  passPercent?: number;
  label: string;
}

export function ExerciseRunner({
  exercises,
  bucket,
  unitId,
  source = 'unit',
  onComplete,
  passPercent,
  label,
}: Props) {
  const [i, setI] = useState(0);
  const [outcomes, setOutcomes] = useState<(Outcome | null)[]>(() => exercises.map(() => null));
  const [round, setRound] = useState(0);
  const nextRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const finished = i >= exercises.length;
  const current = exercises[i];
  const answered = !!outcomes[i];

  useEffect(() => {
    if (answered) nextRef.current?.querySelector('button')?.focus();
  }, [answered]);

  const done = (o: Outcome) => {
    setOutcomes((arr) => arr.map((x, j) => (j === i ? o : x)));
    if (current) void recordExercise({ ...o, exercise: current }, { unitId, source });
  };

  const next = () => {
    const n = i + 1;
    setI(n);
    if (n >= exercises.length) {
      const got = outcomes.filter((o): o is Outcome => !!o);
      const percent = Math.round((got.reduce((a, o) => a + o.score, 0) / exercises.length) * 100);
      onComplete?.(percent, got);
    }
    requestAnimationFrame(() => headRef.current?.focus());
  };

  if (finished) {
    const percent = Math.round(
      (outcomes.reduce((a, o) => a + (o?.score ?? 0), 0) / exercises.length) * 100,
    );
    const wrong = exercises.filter((_, j) => (outcomes[j]?.score ?? 0) < 1);
    return (
      <Card>
        <div ref={headRef} tabIndex={-1}>
          <h3>{t('ex.finished')}</h3>
        </div>
        <p style={{ fontSize: 'var(--fs-xl)', fontWeight: 700 }}>
          {t('ex.score', { score: percent })}
        </p>
        {passPercent !== undefined && (
          <p role="status">
            {percent >= passPercent ? t('ex.passed') : t('ex.notPassed', { pass: passPercent })}
          </p>
        )}
        {wrong.length > 0 && (
          <p class="muted">
            {wrong.length} câu chưa đúng đã được thêm vào Sổ lỗi sai và hàng đợi Ôn hôm nay.
          </p>
        )}
        <Button
          onClick={() => {
            setOutcomes(exercises.map(() => null));
            setI(0);
            setRound((r) => r + 1);
          }}
        >
          {t('common.tryAgain')}
        </Button>
      </Card>
    );
  }

  return (
    <div class="stack">
      <div ref={headRef} tabIndex={-1} class="stack" style={{ gap: 'var(--sp-2)' }}>
        <span class="muted">{t('ex.progress', { i: i + 1, n: exercises.length })}</span>
        <ProgressBar
          value={i / exercises.length}
          label={`${label}: ${t('ex.progress', { i: i + 1, n: exercises.length })}`}
        />
      </div>
      <Card>
        <ExerciseView key={`${current!.id}-${round}`} ex={current!} bucket={bucket} onDone={done} />
      </Card>
      {answered && (
        <div ref={nextRef}>
          <Button variant="primary" block onClick={next}>
            {i + 1 < exercises.length ? t('common.next') : t('ex.finished')}
          </Button>
        </div>
      )}
    </div>
  );
}
