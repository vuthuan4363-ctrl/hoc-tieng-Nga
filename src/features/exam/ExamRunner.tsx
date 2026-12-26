/**
 * Màn hình làm một phần thi ở chế độ «thi như thật» (PLAN-A2 mục 6).
 * - Không hiện đúng/sai sau mỗi câu (`deferred`): nút chính lưu câu trả lời rồi sang câu sau.
 *   Phần viết tự chấm vẫn chạy như thường vì người học phải nộp bài rồi mới so với bài mẫu.
 * - Không cộng XP, không ghi Sổ lỗi sai trong lúc thi; trang kết quả mới cho «Đưa vào ôn tập».
 * - Không có chạm-để-nghe chữ Nga (giữ điều kiện như phòng thi).
 * - «Tạm dừng» giữ nguyên câu đã làm và thời gian để làm tiếp.
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import type { Exercise } from '../../../content/schema';
import { Immersive } from '../../components/Immersive';
import { Button } from '../../components/ui';
import { t } from '../../lib/i18n';
import { ChromeContext } from '../exercises/chrome';
import { ExerciseView } from '../exercises/ExerciseView';
import { focusKind, hotkeyAction, runHotkey } from '../exercises/hotkeys';
import type { Outcome } from '../exercises/shared';
import { TapAudioContext } from '../exercises/tapAudio';
import s from '../exercises/Exercise.module.css';
import { ExamClock, useElapsed } from './ExamClock';
import x from './Exam.module.css';

/** Trạng thái một phần đang làm dở (để tạm dừng rồi làm tiếp). */
export interface RunState {
  i: number;
  outcomes: (Outcome | null)[];
  seconds: number;
}

interface Props {
  exercises: Exercise[];
  bucket: string;
  label: string;
  minutes: number;
  deferred: boolean;
  clock: boolean;
  onClock: () => void;
  state?: RunState;
  onSubmit: (r: RunState) => void;
  onPause: (r: RunState) => void;
}

export function ExamRunner({
  exercises,
  bucket,
  label,
  minutes,
  deferred,
  clock,
  onClock,
  state,
  onSubmit,
  onPause,
}: Props) {
  const [i, setI] = useState(state?.i ?? 0);
  const outs = useRef<(Outcome | null)[]>(state?.outcomes ?? exercises.map(() => null));
  const [answered, setAnswered] = useState(() => outs.current.filter(Boolean).length);
  const start = useRef(Date.now() - (state?.seconds ?? 0) * 1000);
  const elapsed = useElapsed(start.current);
  const [confirm, setConfirm] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const footRef = useRef<HTMLElement | null>(null);
  const current = exercises[i]!;
  const last = i + 1 >= exercises.length;

  const snapshot = (at = i): RunState => ({
    i: at,
    outcomes: [...outs.current],
    seconds: Math.round((Date.now() - start.current) / 1000),
  });
  const next = () => {
    if (last) onSubmit(snapshot());
    else setI(i + 1);
  };
  const done = (o: Outcome) => {
    outs.current[i] = o;
    setAnswered(outs.current.filter(Boolean).length);
    if (deferred) next();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || !stage.current) return;
      const a = hotkeyAction(e, focusKind(document.activeElement));
      if (a && runHotkey(a, stage.current, footRef.current)) e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const left = exercises.length - answered;
  return (
    <Immersive
      title={label}
      exitLabel="Tạm dừng"
      onExit={() => onPause(snapshot())}
      progress={i / exercises.length}
      counter={t('ex.progress', { i: i + 1, n: exercises.length })}
    >
      {(footer) => {
        footRef.current = footer;
        return (
          <ChromeContext.Provider
            value={{
              footer,
              onContinue: next,
              continueLabel: last ? 'Nộp phần này' : t('common.continue'),
              deferred,
              checkLabel: deferred ? (last ? 'Lưu và nộp phần' : 'Lưu, sang câu sau') : undefined,
            }}
          >
            <TapAudioContext.Provider value={false}>
              <ExamClock elapsed={elapsed} minutes={minutes} visible={clock} onToggle={onClock} />
              <div ref={stage} key={current.id} class={s.stage}>
                <ExerciseView ex={current} bucket={bucket} onDone={done} headingLevel={2} />
              </div>
              <div class={x.submitRow}>
                {confirm ? (
                  <>
                    <p role="status">
                      {left > 0
                        ? `Còn ${left} câu chưa trả lời, sẽ tính là sai. Nộp phần này luôn?`
                        : 'Nộp phần này?'}
                    </p>
                    <Button variant="primary" onClick={() => onSubmit(snapshot())}>
                      Nộp phần
                    </Button>
                    <Button onClick={() => setConfirm(false)}>Làm tiếp</Button>
                  </>
                ) : (
                  <Button variant="ghost" onClick={() => setConfirm(true)}>
                    Nộp phần này
                  </Button>
                )}
              </div>
            </TapAudioContext.Provider>
          </ChromeContext.Provider>
        );
      }}
    </Immersive>
  );
}
