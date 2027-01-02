/**
 * "Ôn hôm nay": thẻ đến hạn (FSRS) → câu đã làm sai → từ mới của bài vừa học.
 * Thẻ từ hai chiều; chế độ tự đánh giá hoặc gõ đáp án (Cài đặt).
 */
import { SpeedControls } from '../../components/SpeedControl';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { DictEntry, Exercise } from '../../../content/schema';
import { href } from '../../app/router';
import { AudioButton } from '../../components/AudioButton';
import { Blocks } from '../../components/Blocks';
import { RuInput } from '../../components/RuInput';
import { RuText } from '../../components/RuText';
import {
  Badge,
  Button,
  Card,
  ErrorState,
  LinkButton,
  Loading,
  ProgressBar,
} from '../../components/ui';
import { findExercise, findGrammarPoint, loadLexicon } from '../../lib/data';
import { gradeText, type Verdict } from '../../lib/grading';
import { recordExercise, recordReview } from '../../lib/progress';
import {
  buildTodayQueue,
  formatInterval,
  previewIntervals,
  Rating,
  type Grade,
  type QueueItem,
} from '../../lib/srs';
import type { StoredCard } from '../../lib/storage/types';
import { updateSettings, useSettings, useStore } from '../../lib/store';
import { useAsync } from '../../lib/useAsync';
import { ExerciseView } from '../exercises/ExerciseView';
import { Feedback } from '../exercises/Feedback';
import type { Outcome } from '../exercises/shared';
import p from '../pages.module.css';

const GRADES: { g: Grade; label: string; variant: 'danger' | 'secondary' | 'primary' }[] = [
  { g: Rating.Again as Grade, label: 'Quên', variant: 'danger' },
  { g: Rating.Hard as Grade, label: 'Khó', variant: 'secondary' },
  { g: Rating.Good as Grade, label: 'Nhớ', variant: 'primary' },
  { g: Rating.Easy as Grade, label: 'Dễ', variant: 'secondary' },
];

function gradeFromVerdict(v: Verdict): Grade {
  return (v === 'correct' ? Rating.Good : v === 'almost' ? Rating.Hard : Rating.Again) as Grade;
}

function GradeButtons({ card, onGrade }: { card: StoredCard; onGrade: (g: Grade) => void }) {
  const iv = useMemo(() => previewIntervals(card, Date.now()), [card]);
  return (
    <div class={p.grades} role="group" aria-label="Bạn nhớ thẻ này thế nào?">
      {GRADES.map(({ g, label, variant }) => (
        <Button key={g} variant={variant} class={p.gradeBtn} onClick={() => onGrade(g)}>
          {label}
          <small>{formatInterval(iv[g])}</small>
        </Button>
      ))}
    </div>
  );
}

function WordCard({
  card,
  entry,
  onGraded,
}: {
  card: StoredCard;
  entry: DictEntry;
  onGraded: (g: Grade) => void;
}) {
  const settings = useSettings();
  const [shown, setShown] = useState(false);
  const [typed, setTyped] = useState('');
  const [result, setResult] = useState<ReturnType<typeof gradeText> | null>(null);
  const ruFront = card.direction !== 'vi-ru';
  const typing = settings.reviewMode === 'type' && !ruFront;
  const audio = { text: entry.ru, bucket: entry.level, voice: entry.voice };
  const revealRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (shown) revealRef.current?.focus();
  }, [shown]);

  return (
    <Card>
      <div class={p.flash}>
        <p class={p.sub}>
          {ruFront ? 'Nga → Việt: nghĩa là gì?' : 'Việt → Nga: nói thế nào bằng tiếng Nga?'}
        </p>
        {ruFront ? (
          <div class="row" style={{ justifyContent: 'center' }}>
            <span class={p.flashFront} lang="ru">
              {entry.ru}
            </span>
            <AudioButton {...audio} />
          </div>
        ) : (
          <p class={p.flashFront}>{entry.vi.join('; ')}</p>
        )}
      </div>
      {typing && !result && (
        <form
          class="stack"
          onSubmit={(e) => {
            e.preventDefault();
            if (!typed.trim()) return;
            setResult(gradeText(typed, [entry.ru], { typoTolerance: true }));
            setShown(true);
          }}
        >
          <RuInput value={typed} onInput={setTyped} label="Gõ từ tiếng Nga" />
          <Button type="submit" variant="primary" disabled={!typed.trim()}>
            Kiểm tra
          </Button>
        </form>
      )}
      {!typing && !shown && (
        <Button variant="primary" block onClick={() => setShown(true)}>
          Hiện đáp án
        </Button>
      )}
      {shown && (
        <div class="stack" ref={revealRef} tabIndex={-1}>
          {result && (
            <Feedback
              verdict={result.verdict}
              messages={result.feedback.map((f) => f.message)}
              expected={entry.ru}
              bucket={entry.level}
            />
          )}
          <div class="row" style={{ justifyContent: 'center' }}>
            <span lang="ru" style={{ fontSize: 'var(--fs-xl)', fontWeight: 700 }}>
              {entry.ru}
            </span>
            {!ruFront && <AudioButton {...audio} />}
            <span class={p.ipa}>[{entry.ipa}]</span>
          </div>
          <p style={{ textAlign: 'center' }}>{entry.vi.join('; ')}</p>
          {entry.examples[0] && (
            <p style={{ textAlign: 'center' }}>
              <RuText text={entry.examples[0].ru} lang="ru" /> —{' '}
              <span class="muted">{entry.examples[0].vi}</span>
            </p>
          )}
          {result ? (
            <Button
              variant="primary"
              block
              onClick={() => onGraded(gradeFromVerdict(result.verdict))}
            >
              Tiếp
            </Button>
          ) : (
            <GradeButtons card={card} onGrade={onGraded} />
          )}
        </div>
      )}
    </Card>
  );
}

function ExerciseCard({
  ex,
  unitId,
  onDone,
}: {
  ex: Exercise;
  unitId: string | null;
  onDone: (o: Outcome) => void;
}) {
  const [out, setOut] = useState<Outcome | null>(null);
  return (
    <Card>
      <ExerciseView
        ex={ex}
        bucket={unitId ? unitId.split('-')[0]! : 'common'}
        onDone={(o) => {
          setOut(o);
          void recordExercise({ ...o, exercise: ex }, { unitId, source: unitId ? 'unit' : 'demo' });
        }}
      />
      {out && (
        <Button
          variant="primary"
          block
          onClick={() => onDone(out)}
          style={{ marginTop: 'var(--sp-3)' }}
        >
          Tiếp
        </Button>
      )}
    </Card>
  );
}

function GrammarCard({ card, onGraded }: { card: StoredCard; onGraded: (g: Grade) => void }) {
  const st = useAsync(() => findGrammarPoint(card.ref), [card.ref]);
  const [shown, setShown] = useState(false);
  if (st.status === 'loading') return <Loading />;
  if (st.status === 'error' || !st.data)
    return <ErrorState message="Không tìm thấy điểm ngữ pháp này." />;
  const { unit, point, exercises } = st.data;
  const ex = exercises[card.fsrs.reps % Math.max(1, exercises.length)];
  return (
    <div class="stack">
      <Card>
        <p class={p.sub}>Ôn điểm ngữ pháp bạn từng sai</p>
        <h2 style={{ fontSize: 'var(--fs-lg)' }}>{point.title}</h2>
        <p>{point.summary}</p>
        {shown ? (
          <Blocks blocks={point.blocks} bucket={unit.level} />
        ) : (
          <Button small onClick={() => setShown(true)}>
            Xem lại giải thích
          </Button>
        )}
      </Card>
      {ex ? (
        <ExerciseCard
          ex={ex}
          unitId={unit.id}
          onDone={(o) => onGraded(gradeFromVerdict(o.verdict))}
        />
      ) : (
        <GradeButtons card={card} onGrade={onGraded} />
      )}
    </div>
  );
}

function QueueItemView({ item, onNext }: { item: QueueItem; onNext: () => void }) {
  const st = useAsync(async () => {
    if (item.kind === 'mistake')
      return { ex: await findExercise(item.mistake.exerciseId, item.mistake.unitId) };
    const c = item.card;
    if (c.kind === 'word') {
      const lex = await loadLexicon();
      return { entry: lex.entries.get(c.ref) ?? null };
    }
    if (c.kind === 'exercise') return { ex: await findExercise(c.ref, c.unitId) };
    return {};
  }, [item]);
  if (st.status === 'loading') return <Loading />;
  if (st.status === 'error') return <ErrorState onRetry={st.reload} />;

  const gradeCard = async (g: Grade) => {
    if (item.kind === 'card') await recordReview(item.card, g);
    onNext();
  };

  if (item.kind === 'mistake') {
    if (!st.data.ex) return <SkipMissing onNext={onNext} />;
    return <ExerciseCard ex={st.data.ex} unitId={item.mistake.unitId} onDone={onNext} />;
  }
  const c = item.card;
  if (c.kind === 'word') {
    if (!st.data.entry) return <SkipMissing onNext={onNext} />;
    return (
      <WordCard key={c.id} card={c} entry={st.data.entry} onGraded={(g) => void gradeCard(g)} />
    );
  }
  if (c.kind === 'exercise') {
    if (!st.data.ex) return <SkipMissing onNext={onNext} />;
    return (
      <ExerciseCard
        ex={st.data.ex}
        unitId={c.unitId}
        onDone={(o) => void gradeCard(gradeFromVerdict(o.verdict))}
      />
    );
  }
  return <GrammarCard card={c} onGraded={(g) => void gradeCard(g)} />;
}

function SkipMissing({ onNext }: { onNext: () => void }) {
  return (
    <Card>
      <p>Nội dung của thẻ này không còn trong phiên bản hiện tại của ứng dụng.</p>
      <Button onClick={onNext}>Bỏ qua</Button>
    </Card>
  );
}

const KIND_LABEL = { word: 'Thẻ từ', grammar: 'Ngữ pháp', exercise: 'Bài tập' } as const;

export default function ReviewPage() {
  const store = useStore();
  const settings = useSettings();
  const [session, setSession] = useState(0);
  const st = useAsync(async () => {
    const [cards, mistakes] = await Promise.all([store.listCards(), store.listMistakes()]);
    return buildTodayQueue({ cards, mistakes, now: Date.now(), newLimit: settings.newPerDay });
  }, [session]);
  const [i, setI] = useState(0);
  const headRef = useRef<HTMLDivElement>(null);

  const next = () => {
    setI((x) => x + 1);
    requestAnimationFrame(() => headRef.current?.focus());
  };

  return (
    <section class="stack">
      <div class={p.pageHead}>
        <h1>Ôn hôm nay</h1>
        <p class={p.lead}>
          Thẻ đến hạn được ưu tiên trước, rồi câu đã làm sai và từ mới của bài vừa học.
        </p>
        <SpeedControls />
      </div>
      <fieldset class={p.field}>
        <legend>Cách ôn thẻ từ</legend>
        <div class={p.choiceRow}>
          {(
            [
              ['self', 'Tự đánh giá'],
              ['type', 'Gõ đáp án (Việt → Nga)'],
            ] as const
          ).map(([v, l]) => (
            <label key={v} class={p.choice}>
              <input
                type="radio"
                name="review-mode"
                checked={settings.reviewMode === v}
                onChange={() => void updateSettings({ reviewMode: v })}
              />
              {l}
            </label>
          ))}
        </div>
      </fieldset>
      {st.status === 'loading' && <Loading />}
      {st.status === 'error' && <ErrorState onRetry={st.reload} />}
      {st.status === 'ok' &&
        (st.data.length === 0 ? (
          <Card>
            <h2 style={{ fontSize: 'var(--fs-lg)' }}>Không có gì cần ôn lúc này</h2>
            <p>
              Học thêm bài mới để có thẻ ôn, hoặc quay lại sau — FSRS sẽ nhắc đúng lúc bạn sắp quên.
            </p>
            <LinkButton href={href('/learn')} variant="primary">
              Học bài mới
            </LinkButton>
          </Card>
        ) : i >= st.data.length ? (
          <Card>
            <div ref={headRef} tabIndex={-1}>
              <h2 style={{ fontSize: 'var(--fs-lg)' }}>Xong lượt ôn!</h2>
            </div>
            <p>Bạn đã ôn {st.data.length} mục.</p>
            <Button
              variant="primary"
              onClick={() => {
                setI(0);
                setSession((x) => x + 1);
              }}
            >
              Kiểm tra lại hàng đợi
            </Button>
          </Card>
        ) : (
          <div class="stack">
            <div ref={headRef} tabIndex={-1} class="stack" style={{ gap: 'var(--sp-2)' }}>
              <div class="row">
                <span class="muted">
                  {i + 1}/{st.data.length}
                </span>
                <Badge>
                  {st.data[i]!.kind === 'mistake'
                    ? 'Câu đã sai'
                    : `${KIND_LABEL[(st.data[i] as Extract<QueueItem, { kind: 'card' }>).card.kind]}${
                        (st.data[i] as Extract<QueueItem, { kind: 'card' }>).reason === 'new'
                          ? ' · mới'
                          : ''
                      }`}
                </Badge>
              </div>
              <ProgressBar value={i / st.data.length} label={`Đã ôn ${i}/${st.data.length}`} />
            </div>
            <QueueItemView key={`${session}-${i}`} item={st.data[i]!} onNext={next} />
          </div>
        ))}
    </section>
  );
}
