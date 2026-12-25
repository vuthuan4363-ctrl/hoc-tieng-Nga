/**
 * Chạy một loạt bài tập lần lượt ở màn hình toàn màn hình (DESIGN.md mục 3); ghi kết quả,
 * sổ lỗi sai và trả về điểm. Trong trang chỉ hiện thẻ «Bắt đầu» với số câu và điểm cao nhất.
 */
import { Play, RotateCcw, Trophy } from 'lucide-preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import type { Exercise } from '../../../content/schema';
import { Immersive } from '../../components/Immersive';
import { Button, Card, cls } from '../../components/ui';
import { answerFeedback } from '../../lib/feedback';
import { t } from '../../lib/i18n';
import { recordExercise } from '../../lib/progress';
import { currentSettings } from '../../lib/store';
import { ChromeContext } from './chrome';
import { ExerciseView } from './ExerciseView';
import type { Outcome } from './shared';
import { Burst } from './Burst';
import { focusKind, hotkeyAction, runHotkey } from './hotkeys';
import { TapAudioContext } from './tapAudio';
import s from './Exercise.module.css';

interface Props {
  exercises: Exercise[];
  bucket: string;
  unitId: string | null;
  source?: 'unit' | 'demo';
  /** Gọi khi làm xong cả loạt, với điểm phần trăm. */
  onComplete?: (percent: number, outcomes: Outcome[]) => void;
  passPercent?: number;
  /** Tên loạt bài, ví dụ «Luyện tập». */
  label: string;
  /** Mô tả ngắn trên thẻ bắt đầu. */
  intro?: string;
  /** Mở thẳng màn hình bài tập (không cần bấm Bắt đầu). */
  autoStart?: boolean;
  /** Gọi khi đóng màn hình bài tập (thoát hoặc xong). */
  onClose?: () => void;
  /** Tắt «chạm chữ Nga để nghe» (bài thi thử: giữ điều kiện như phòng thi). */
  noTapAudio?: boolean;
  best?: number | null;
}

export function ExerciseRunner(props: Props) {
  const { exercises, label, intro, autoStart, best, passPercent } = props;
  const [open, setOpen] = useState(!!autoStart);
  const startBtn = useRef<HTMLButtonElement>(null);
  const close = () => {
    setOpen(false);
    props.onClose?.();
    requestAnimationFrame(() => startBtn.current?.focus());
  };
  return (
    <>
      <Card class={s.launch}>
        <div class={s.launchText}>
          <h3 class={s.launchTitle}>{label}</h3>
          <p class={s.launchMeta}>
            {exercises.length} câu
            {passPercent !== undefined && ` · cần đạt ${passPercent}%`}
            {best != null && ` · điểm cao nhất: ${best}%`}
          </p>
          {intro && <p class={s.launchIntro}>{intro}</p>}
        </div>
        <Button variant="primary" big btnRef={startBtn} onClick={() => setOpen(true)}>
          <Play size={20} aria-hidden="true" />
          {best != null ? t('common.tryAgain') : t('common.start')}
        </Button>
      </Card>
      {open && <RunnerScreen {...props} onExit={close} />}
    </>
  );
}

function RunnerScreen({
  exercises,
  bucket,
  unitId,
  source = 'unit',
  onComplete,
  passPercent,
  label,
  onExit,
  noTapAudio,
}: Props & { onExit: () => void }) {
  const [i, setI] = useState(0);
  const [outcomes, setOutcomes] = useState<(Outcome | null)[]>(() => exercises.map(() => null));
  const [round, setRound] = useState(0);
  const finished = i >= exercises.length;
  const current = exercises[i];
  const resultRef = useRef<HTMLHeadingElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const footRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (finished) resultRef.current?.focus();
  }, [finished]);

  // Phím tắt trên máy tính: 1–9 chọn, Enter kiểm tra / tiếp tục, Space nghe lại (xem hotkeys.ts).
  useEffect(() => {
    if (finished) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || !stage.current) return;
      const a = hotkeyAction(e, focusKind(document.activeElement));
      if (a && runHotkey(a, stage.current, footRef.current)) e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [finished]);

  const done = (o: Outcome) => {
    answerFeedback(o.verdict, currentSettings());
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
  };

  const percent = Math.round(
    (outcomes.reduce((a, o) => a + (o?.score ?? 0), 0) / exercises.length) * 100,
  );
  const wrong = exercises.filter((_, j) => (outcomes[j]?.score ?? 0) < 1).length;
  const passed = passPercent === undefined || percent >= passPercent;

  return (
    <Immersive
      title={label}
      onExit={onExit}
      progress={finished ? 1 : i / exercises.length}
      counter={finished ? undefined : t('ex.progress', { i: i + 1, n: exercises.length })}
      footer={
        finished ? (
          <>
            <Button variant="primary" big block onClick={onExit}>
              {t('ex.done')}
            </Button>
            <Button
              variant="secondary"
              block
              onClick={() => {
                setOutcomes(exercises.map(() => null));
                setI(0);
                setRound((r) => r + 1);
              }}
            >
              <RotateCcw size={18} aria-hidden="true" />
              {t('common.tryAgain')}
            </Button>
          </>
        ) : undefined
      }
    >
      {(footer) => {
        footRef.current = footer;
        return finished ? (
          <div class={s.result}>
            <span class={cls(s.resultIcon, passed ? s.resultOk : s.resultTry)} aria-hidden="true">
              <Trophy size={44} />
              {passed && <Burst />}
            </span>
            <h2 ref={resultRef} tabIndex={-1}>
              {passed ? t('ex.finished') : t('ex.almostThere')}
            </h2>
            <p class={s.resultScore}>{t('ex.score', { score: percent })}</p>
            {passPercent !== undefined && (
              <p role="status">
                {passed ? t('ex.passed') : t('ex.notPassed', { pass: passPercent })}
              </p>
            )}
            {wrong > 0 && (
              <p class="muted">
                {wrong} câu chưa đúng đã được thêm vào Sổ lỗi sai và hàng đợi Ôn hôm nay.
              </p>
            )}
          </div>
        ) : (
          <ChromeContext.Provider
            value={{
              footer,
              onContinue: next,
              continueLabel: i + 1 < exercises.length ? t('common.continue') : t('ex.seeResult'),
            }}
          >
            <TapAudioContext.Provider value={!noTapAudio}>
              {/* Câu mới trượt nhẹ vào (chỉ khi không giảm chuyển động, xem Exercise.module.css). */}
              <div ref={stage} key={`${current!.id}-${round}`} class={s.stage}>
                <ExerciseView ex={current!} bucket={bucket} onDone={done} headingLevel={2} />
              </div>
              <p class={s.hotkeyHint} aria-hidden="true">
                Phím tắt: <kbd>1</kbd>–<kbd>9</kbd> chọn · <kbd>Enter</kbd> kiểm tra / tiếp ·{' '}
                <kbd>Space</kbd> nghe lại
              </p>
            </TapAudioContext.Provider>
          </ChromeContext.Provider>
        );
      }}
    </Immersive>
  );
}
