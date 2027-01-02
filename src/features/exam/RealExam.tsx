/**
 * Chế độ «thi như thật» (PLAN-A2 mục 6, IDEAS mục 7): làm lần lượt năm phần như phòng thi.
 * - Tuỳ chọn, mặc định tắt: bật bằng ô chọn «Thi như thật» ở trang bắt đầu thi.
 * - Mỗi phần có đồng hồ đã làm / còn lại, ẩn được; hết giờ chỉ nhắc nhẹ, không khoá bài.
 * - Không hiện đáp án từng câu cho tới khi nộp phần đó; không gắn với XP hay chuỗi ngày.
 * - Trang kết quả gom năm phần, so với ngưỡng đạt; câu sai nhóm theo điểm ngữ pháp, có nút
 *   «Đưa vào ôn tập» (Sổ lỗi sai + FSRS).
 * - Mỗi lần thi xong được lưu vào lịch sử (meta `examHistory:<cấp>`, nằm trong file sao lưu).
 * Phiên thi đang làm chỉ nằm trong bộ nhớ của trang: rời trang thì mất (ghi rõ ở màn hình bắt đầu).
 */
import { SpeedLockContext } from '../../lib/audioSpeed';
import { CircleAlert, CircleCheck } from 'lucide-preact';
import { Fragment } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { EXAM_SECTIONS } from '../../../content/schema/constants';
import type {
  ExamData,
  ExamSection,
  ExamSectionId,
  Exercise,
  Level,
} from '../../../content/schema';
import { href } from '../../app/router';
import { AudioButton } from '../../components/AudioButton';
import { RuText } from '../../components/RuText';
import { Badge, Button, Card } from '../../components/ui';
import {
  addAttempt,
  examHistoryKey,
  examKey,
  groupMistakes,
  recordSection,
  spokenDuration,
  type ExamAttempt,
  type ExamResult,
  type MistakeGroup,
} from '../../lib/exam';
import { reviewExamMistakes } from '../../lib/progress';
import { notifyProgress, useStore } from '../../lib/store';
import type { Outcome } from '../exercises/shared';
import p from '../pages.module.css';
import { ExamClock, useElapsed } from './ExamClock';
import { ExamRunner, type RunState } from './ExamRunner';
import { expectedOf, itemLabel, sectionPercent, tfLabel, unanswered } from './review';
import { SpeakingTasks } from './SpeakingTasks';
import x from './Exam.module.css';

interface SectionDone {
  percent: number;
  seconds: number;
  /** Câu và kết quả (phần nói không có). */
  items: { exercise: Exercise; outcome: Outcome }[];
}

type Phase = 'ready' | 'running' | 'review';

export function RealExam({ exam, level }: { exam: ExamData; level: Level }) {
  const store = useStore();
  const [step, setStep] = useState(-1);
  const [phase, setPhase] = useState<Phase>('ready');
  const [clock, setClock] = useState(true);
  const [paused, setPaused] = useState<Partial<Record<ExamSectionId, RunState>>>({});
  const [done, setDone] = useState<Partial<Record<ExamSectionId, SectionDone>>>({});
  const heading = useRef<HTMLHeadingElement>(null);
  const section = exam.sections[step];

  // Đổi bước hay pha: đưa tiêu điểm về tiêu đề của bước để người dùng bàn phím, trình đọc màn hình
  // biết mình đang ở đâu.
  useEffect(() => {
    if (step >= 0 && phase !== 'running') heading.current?.focus();
  }, [step, phase]);

  const finishSection = (id: ExamSectionId, r: SectionDone) => {
    setDone((d) => ({ ...d, [id]: r }));
    setPaused((s) => ({ ...s, [id]: undefined }));
  };

  const finishExam = async (speaking: SectionDone) => {
    const all = { ...done, speaking };
    setDone(all);
    const attempt: ExamAttempt = {
      at: Date.now(),
      passPercent: exam.passPercent,
      sections: Object.fromEntries(
        EXAM_SECTIONS.filter((id) => all[id]).map((id) => [
          id,
          { percent: all[id]!.percent, seconds: all[id]!.seconds },
        ]),
      ),
    };
    const [history, result] = await Promise.all([
      store.getMeta<ExamAttempt[]>(examHistoryKey(level)),
      store.getMeta<ExamResult>(examKey(level)),
    ]);
    let r = result;
    for (const id of EXAM_SECTIONS) if (all[id]) r = recordSection(r, id, all[id]!.percent);
    await store.setMeta(examHistoryKey(level), addAttempt(history, attempt));
    await store.setMeta(examKey(level), r);
    notifyProgress();
    setStep(EXAM_SECTIONS.length);
    setPhase('review');
  };

  if (step < 0)
    return (
      <Card>
        <div class="stack" style={{ gap: 'var(--sp-3)' }}>
          <h2 class={x.h2}>Thi như thật: cách làm</h2>
          <ul class={x.bullets}>
            <li>Làm lần lượt năm phần, như trong phòng thi. Thời gian mỗi phần ghi ở dưới.</li>
            <li>
              Trong lúc làm, app <strong>không</strong> báo đúng hay sai. Nộp xong một phần mới xem
              được điểm và đáp án của phần đó.
            </li>
            <li>
              Đồng hồ chỉ để bạn tự canh, ẩn được. Hết giờ app chỉ nhắc, vẫn cho làm tiếp rồi nộp.
            </li>
            <li>Không cộng XP, không tính vào chuỗi ngày học. Điểm được lưu vào lịch sử thi.</li>
            <li>
              «Tạm dừng» giữ nguyên câu đã làm. Nhưng nếu rời trang này, lượt thi đang làm sẽ mất.
            </li>
          </ul>
          <ol class={x.steps}>
            {exam.sections.map((s, i) => (
              <li key={s.id}>
                <span>
                  Phần {i + 1}. {s.title}
                </span>
                <span class="muted">khoảng {s.minutes} phút</span>
              </li>
            ))}
          </ol>
          <div>
            <Button variant="primary" big onClick={() => setStep(0)}>
              Bắt đầu phần 1
            </Button>
          </div>
        </div>
      </Card>
    );

  if (step >= EXAM_SECTIONS.length) return <FinalResults exam={exam} level={level} done={done} />;

  const sec = section!;
  const n = step + 1;
  const result = done[sec.id];
  const nextSec = exam.sections[step + 1];
  const goNext = () => {
    setStep(step + 1);
    setPhase('ready');
  };

  // Thi như thật: audio luôn 1× như phòng thi ТРКИ (DECISIONS mục 76).
  return (
    <SpeedLockContext.Provider value={1}>
      <div class="stack">
        <StepList exam={exam} step={step} done={done} />
        {sec.id === 'speaking' ? (
          <SpeakingStep
            section={sec}
            n={n}
            level={level}
            passPercent={exam.passPercent}
            clock={clock}
            onClock={() => setClock(!clock)}
            headingRef={heading}
            onSave={(pct, seconds) => finishExam({ percent: pct, seconds, items: [] })}
          />
        ) : phase === 'review' && result ? (
          <Card>
            <div class="stack" style={{ gap: 'var(--sp-3)' }}>
              <h2 class={x.h2} ref={heading} tabIndex={-1}>
                Phần {n}. {sec.title}: đã nộp
              </h2>
              <SectionScore r={result} minutes={sec.minutes} pass={exam.passPercent} />
              {sec.id !== 'writing' && <AnswerReview items={result.items} bucket={level} />}
              {nextSec && (
                <div>
                  <Button variant="primary" big onClick={goNext}>
                    Sang phần {n + 1}: {nextSec.title}
                  </Button>
                </div>
              )}
            </div>
          </Card>
        ) : (
          <Card>
            <div class="stack" style={{ gap: 'var(--sp-3)' }}>
              <h2 class={x.h2} ref={heading} tabIndex={-1}>
                Phần {n}. {sec.title}
              </h2>
              <p class={p.sub}>
                {sec.exercises.length} câu · khoảng {sec.minutes} phút
                {sec.id === 'writing' ? ' · tự chấm sau khi nộp bài' : ''}
              </p>
              <p>{sec.intro}</p>
              {paused[sec.id] && (
                <p role="status">
                  Đang tạm dừng ở câu {paused[sec.id]!.i + 1}/{sec.exercises.length}.
                </p>
              )}
              <div>
                <Button variant="primary" big onClick={() => setPhase('running')}>
                  {paused[sec.id] ? 'Làm tiếp' : `Bắt đầu phần ${n}`}
                </Button>
              </div>
            </div>
          </Card>
        )}
        {phase === 'running' && sec.id !== 'speaking' && (
          <ExamRunner
            exercises={sec.exercises}
            bucket={level}
            label={`Phần ${n}. ${sec.title}`}
            minutes={sec.minutes}
            deferred={sec.id !== 'writing'}
            clock={clock}
            onClock={() => setClock(!clock)}
            state={paused[sec.id]}
            onPause={(st) => {
              setPaused((s) => ({ ...s, [sec.id]: st }));
              setPhase('ready');
            }}
            onSubmit={(st) => {
              finishSection(sec.id, {
                percent: sectionPercent(st.outcomes),
                seconds: st.seconds,
                items: sec.exercises.map((e, j) => ({
                  exercise: e,
                  outcome: st.outcomes[j] ?? unanswered(e),
                })),
              });
              setPhase('review');
            }}
          />
        )}
      </div>
    </SpeedLockContext.Provider>
  );
}

function StepList({
  exam,
  step,
  done,
}: {
  exam: ExamData;
  step: number;
  done: Partial<Record<ExamSectionId, SectionDone>>;
}) {
  return (
    <ol class={x.steps} aria-label="Các phần của bài thi">
      {exam.sections.map((s, i) => {
        const r = done[s.id];
        return (
          <li
            key={s.id}
            class={i === step ? x.current : undefined}
            aria-current={i === step ? 'step' : undefined}
          >
            <span>
              Phần {i + 1}. {s.title}
            </span>
            {r ? (
              <Badge tone={r.percent >= exam.passPercent ? 'ok' : 'warn'}>{r.percent}%</Badge>
            ) : (
              <span class="muted">{i === step ? 'đang làm' : 'chưa làm'}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

function SectionScore({ r, minutes, pass }: { r: SectionDone; minutes: number; pass: number }) {
  const ok = r.percent >= pass;
  return (
    <p role="status" class={x.verdict}>
      Điểm: {r.percent}% <Badge tone={ok ? 'ok' : 'warn'}>{ok ? 'đạt' : 'chưa đạt'}</Badge>
      <span class="muted">
        {' '}
        · cần {pass}% · thời gian {spokenDuration(r.seconds)} / gợi ý {minutes} phút
      </span>
    </p>
  );
}

function SpeakingStep({
  section,
  n,
  level,
  passPercent,
  clock,
  onClock,
  headingRef,
  onSave,
}: {
  section: ExamSection;
  n: number;
  level: Level;
  passPercent: number;
  clock: boolean;
  onClock: () => void;
  headingRef: { current: HTMLHeadingElement | null };
  onSave: (percent: number, seconds: number) => Promise<void>;
}) {
  const [start] = useState(() => Date.now());
  const elapsed = useElapsed(start);
  return (
    <>
      <Card>
        <div class="stack" style={{ gap: 'var(--sp-3)' }}>
          <h2 class={x.h2} ref={headingRef} tabIndex={-1}>
            Phần {n}. {section.title}
          </h2>
          <p>{section.intro}</p>
          <ExamClock
            elapsed={elapsed}
            minutes={section.minutes}
            visible={clock}
            onToggle={onClock}
          />
        </div>
      </Card>
      <SpeakingTasks
        level={level}
        section={section}
        passPercent={passPercent}
        saveLabel="Nộp phần nói và xem kết quả"
        onSave={(pct) => onSave(pct, Math.round((Date.now() - start) / 1000))}
      />
    </>
  );
}

/** Danh sách câu đã làm của một phần: câu sai mở sẵn, câu đúng thu gọn. */
function AnswerReview({ items, bucket }: { items: SectionDone['items']; bucket: string }) {
  const wrong = items.filter((it) => it.outcome.score < 1).length;
  return (
    <div class="stack" style={{ gap: 'var(--sp-2)' }}>
      <h3 class={x.h3}>Đáp án và giải thích ({wrong ? `${wrong} câu chưa đúng` : 'đúng hết'})</h3>
      <ol class={x.review}>
        {items.map(({ exercise: e, outcome: o }, i) => {
          const ok = o.score >= 1;
          return (
            <li key={e.id}>
              <details open={!ok}>
                <summary>
                  {ok ? (
                    <CircleCheck size={20} class={x.iconOk} aria-label="Đúng" />
                  ) : (
                    <CircleAlert size={20} class={x.iconBad} aria-label="Chưa đúng" />
                  )}
                  <span>
                    {i + 1}. <RuText plain text={itemLabel(e)} />
                  </span>
                </summary>
                <ItemDetail e={e} o={o} bucket={bucket} />
              </details>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function ItemDetail({ e, o, bucket }: { e: Exercise; o: Outcome; bucket: string }) {
  const audio = e.type === 'listen-choose' || e.type === 'dictation' ? e.audio : undefined;
  if (e.type === 'reading-tf') {
    const mine = o.answer.split(',');
    return (
      <dl>
        {e.statements.map((st, k) => (
          <Fragment key={k}>
            <dt>
              <RuText text={st.text} />
            </dt>
            <dd>
              {mine[k] === st.answer ? '✓ ' : '✗ '}
              Bạn chọn: {tfLabel(mine[k])} · Đáp án: {tfLabel(st.answer)}.{' '}
              <RuText text={st.explain} />
            </dd>
          </Fragment>
        ))}
      </dl>
    );
  }
  return (
    <dl>
      {audio && (
        <>
          <dt>Nghe lại</dt>
          <dd class="row">
            <AudioButton text={audio.ru} voice={audio.voice} bucket={bucket} small />
            <RuText text={audio.ru} lang="ru" />
          </dd>
        </>
      )}
      <dt>Bạn trả lời</dt>
      <dd>{o.answer ? <RuText text={o.answer} /> : <span class="muted">(chưa trả lời)</span>}</dd>
      <dt>Đáp án</dt>
      <dd>
        <RuText text={o.expected || expectedOf(e)} />
      </dd>
      {o.explanation && (
        <>
          <dt>Giải thích</dt>
          <dd>
            <RuText text={o.explanation} />
          </dd>
        </>
      )}
    </dl>
  );
}

function FinalResults({
  exam,
  level,
  done,
}: {
  exam: ExamData;
  level: Level;
  done: Partial<Record<ExamSectionId, SectionDone>>;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const [sent, setSent] = useState<Set<string>>(new Set());
  useEffect(() => heading.current?.focus(), []);
  const passed = exam.sections.filter((s) => (done[s.id]?.percent ?? 0) >= exam.passPercent);
  const all = passed.length === exam.sections.length;
  const wrong = EXAM_SECTIONS.flatMap((id) =>
    (done[id]?.items ?? [])
      .filter((it) => it.outcome.score < 1 && it.exercise.type !== 'writing')
      .map((it) => ({ exercise: it.exercise, section: id, outcome: it.outcome })),
  );
  const groups = groupMistakes(wrong);
  const send = async (keys: string[], list: typeof wrong) => {
    await reviewExamMistakes(list.map((w) => ({ ...w.outcome, exercise: w.exercise })));
    setSent((s) => new Set([...s, ...keys]));
  };
  const titleOf = (g: MistakeGroup<Exercise>) => {
    const info = g.grammarPoint ? exam.points?.[g.grammarPoint] : undefined;
    if (info) return info.title;
    return exam.sections.find((s) => s.id === g.section)?.title ?? g.section;
  };
  const left = groups.filter((g) => !sent.has(g.key));
  return (
    <div class="stack">
      <Card>
        <div class="stack" style={{ gap: 'var(--sp-3)' }}>
          <h2 class={x.h2} ref={heading} tabIndex={-1}>
            Kết quả thi như thật
          </h2>
          <ul class={x.results}>
            {exam.sections.map((s, i) => {
              const r = done[s.id];
              const ok = (r?.percent ?? 0) >= exam.passPercent;
              return (
                <li key={s.id}>
                  <span>
                    Phần {i + 1}. {s.title}
                    {r && <span class="muted"> · {spokenDuration(r.seconds)}</span>}
                  </span>
                  <Badge tone={ok ? 'ok' : 'warn'}>
                    {r?.percent ?? 0}% · {ok ? 'đạt' : 'chưa đạt'}
                  </Badge>
                </li>
              );
            })}
          </ul>
          <p role="status" class={x.verdict}>
            {all
              ? `Chúc mừng! Bạn đạt cả năm phần (mỗi phần từ ${exam.passPercent}%).`
              : `Đạt ${passed.length}/${exam.sections.length} phần. Mỗi phần cần từ ${exam.passPercent}%.`}
          </p>
          <p class={p.sub}>Điểm đã lưu vào lịch sử thi và vào bảng kết quả của bài thi thử.</p>
        </div>
      </Card>

      {groups.length > 0 && (
        <Card>
          <div class="stack" style={{ gap: 'var(--sp-3)' }}>
            <h2 class={x.h2}>Câu sai theo điểm ngữ pháp</h2>
            <p class={p.sub}>
              Đưa vào ôn tập: các câu này vào Sổ lỗi sai và hàng đợi Ôn hôm nay, điểm ngữ pháp được
              lên lịch ôn lại. Không cộng XP.
            </p>
            {left.length > 1 && (
              <div>
                <Button
                  variant="primary"
                  onClick={() =>
                    void send(
                      left.map((g) => g.key),
                      wrong.filter((w) =>
                        left.some((g) => g.items.some((it) => it.exercise === w.exercise)),
                      ),
                    )
                  }
                >
                  Đưa tất cả {left.reduce((a, g) => a + g.items.length, 0)} câu vào ôn tập
                </Button>
              </div>
            )}
            <ul class={x.groups}>
              {groups.map((g) => {
                const info = g.grammarPoint ? exam.points?.[g.grammarPoint] : undefined;
                const isSent = sent.has(g.key);
                return (
                  <li key={g.key}>
                    <div class={x.groupHead}>
                      <h3>
                        <RuText text={titleOf(g)} />
                      </h3>
                      <span class="muted">{g.items.length} câu sai</span>
                    </div>
                    {info && (
                      <p class={p.sub}>
                        Ôn lại:{' '}
                        <a href={href(`/unit/${info.unitId}/grammar`)}>
                          {info.unitId.toUpperCase()} · <RuText text={info.unitTitle} />
                        </a>
                      </p>
                    )}
                    <ul class={x.bullets}>
                      {g.items.map((it) => (
                        <li key={it.exercise.id}>
                          <RuText text={itemLabel(it.exercise)} />
                        </li>
                      ))}
                    </ul>
                    <div>
                      {isSent ? (
                        <p role="status">
                          <CircleCheck size={18} class={x.iconOk} aria-hidden="true" /> Đã đưa vào
                          ôn tập
                        </p>
                      ) : (
                        <Button
                          onClick={() =>
                            void send(
                              [g.key],
                              wrong.filter((w) => g.items.some((it) => it.exercise === w.exercise)),
                            )
                          }
                        >
                          Đưa {g.items.length} câu vào ôn tập
                        </Button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </Card>
      )}
      <div>
        <a href={href(`/exam/${level}`)}>Về trang bài thi thử</a>
      </div>
    </div>
  );
}
