/**
 * Bài test xếp lớp thích ứng ~10 phút (CLAUDE.md mục 15.1).
 * Không chấm từng câu trong lúc làm (để không ảnh hưởng tâm lý); xem lại đáp án ở màn hình kết quả.
 */
import { SpeedControl } from '../../components/SpeedControl';
import { TaskText } from '../../components/TaskText';
import { placementPromptRu } from '../../lib/taskLang';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { PlacementItem } from '../../../content/schema';
import type { PageProps } from '../../app/routes';
import { href, navigate } from '../../app/router';
import { AudioButton } from '../../components/AudioButton';
import {
  Button,
  Card,
  ErrorState,
  LinkButton,
  Loading,
  Note,
  PageHead,
  ProgressBar,
} from '../../components/ui';
import { loadPlacementBank } from '../../lib/data';
import { cyrb53 } from '../../lib/hash';
import { loadPlanData, savePlanner } from '../../lib/plan-state';
import type { PlacementQuestionRef, PlacementSession } from '../../lib/planner/planner';
import {
  DEFAULT_TIME_LIMIT_SEC,
  MAX_QUESTIONS,
  MIN_FOR_RESULT,
  MIN_QUESTIONS,
  bankLevels,
  capToContent,
  confidenceVi,
  createPlacementEngine,
  enoughForResult,
  explainPlacement,
  highestContentLevel,
} from '../../lib/planner/placement';
import type { LearnerProfile, PlacementResult, PlacementSkill } from '../../lib/planner/types';
import { useAsync } from '../../lib/useAsync';
import { LV, SKILL_VI } from './labels';
import s from './Plan.module.css';
import { track } from '../../lib/analytics';

/** Thứ tự đáp án cố định theo id câu (đáp án đúng trong dữ liệu luôn đứng đầu). */
export function shuffledOptions(q: PlacementItem): PlacementItem['options'] {
  return q.options
    .map((o, i) => ({ o, k: cyrb53(`${q.id}|${i}`) }))
    .sort((a, b) => a.k - b.k)
    .map((x) => x.o);
}

function mmss(sec: number): string {
  const m = Math.floor(sec / 60);
  return `${m}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
}

export default function PlacementPage({ route }: Partial<PageProps>) {
  const st = useAsync(async () => {
    const [bank, data] = await Promise.all([loadPlacementBank(), loadPlanData()]);
    return { bank, data };
  }, []);
  if (st.status === 'loading') return <Loading />;
  if (st.status === 'error') return <ErrorState onRetry={st.reload} />;
  // Đến từ bước 3 của «Bắt đầu học» (đã giới thiệu bài test ở đó) thì vào thẳng câu đầu tiên.
  return (
    <Test bank={st.data.bank} data={st.data.data} autoStart={route?.query.get('start') === '1'} />
  );
}

function Test({
  bank,
  data,
  autoStart,
}: {
  bank: PlacementItem[];
  data: Awaited<ReturnType<typeof loadPlanData>>;
  autoStart: boolean;
}) {
  const refs: PlacementQuestionRef[] = useMemo(
    () => bank.map((q) => ({ id: q.id, level: q.level, skill: q.skill })),
    [bank],
  );
  const byId = useMemo(() => new Map(bank.map((q) => [q.id, q])), [bank]);
  const engine = useMemo(() => createPlacementEngine(bankLevels(refs)), [refs]);
  const [session, setSession] = useState<PlacementSession | null>(null);
  const [current, setCurrent] = useState<PlacementQuestionRef | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [shownAt, setShownAt] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [result, setResult] = useState<PlacementResult | null>(null);
  /** Dừng khi chưa đủ câu: không đưa ra cấp, mời làm tiếp. */
  const [tooFew, setTooFew] = useState(false);
  const head = useRef<HTMLHeadingElement>(null);
  const maxContent = highestContentLevel(data.catalog.levels);

  useEffect(() => {
    if (!session || result) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [session, result]);
  useEffect(() => head.current?.focus(), [current?.id, result, tooFew]);

  const finish = async (sess: PlacementSession) => {
    if (!enoughForResult(sess.answers)) {
      setTooFew(true);
      return;
    }
    const r = capToContent(engine.estimate(sess, Date.now()), maxContent);
    setResult(r);
    setCurrent(null);
    const t = Date.now();
    const old = data.state.profile;
    const profile: LearnerProfile = {
      purposes: old?.purposes ?? [],
      selfAssessment: old?.selfAssessment ?? 'some',
      placement: r,
      createdAt: old?.createdAt ?? t,
      updatedAt: t,
    };
    await savePlanner({ ...data.state, profile }, { kind: 'placement-taken', result: r });
    track('Xong test xếp lớp', { cap: r.overall.level, so_cau: sess.answers.length });
  };

  const start = () => {
    const sess: PlacementSession = {
      startedAt: Date.now(),
      timeLimitSec: DEFAULT_TIME_LIMIT_SEC,
      answers: [],
      asked: [],
    };
    setSession(sess);
    setResult(null);
    setCurrent(engine.nextQuestion(sess, refs, Date.now()));
    setPicked(null);
    setShownAt(Date.now());
  };

  /** Phiên sau khi ghi câu đang chọn (nếu có). */
  const withPicked = (): PlacementSession | null => {
    if (!session || !current || picked === null) return session;
    const q = byId.get(current.id)!;
    const opt = shuffledOptions(q)[picked]!;
    const t = Date.now();
    return {
      ...session,
      answers: [
        ...session.answers,
        {
          questionId: q.id,
          level: q.level,
          skill: q.skill,
          correct: opt.correct,
          seconds: Math.round((t - shownAt) / 1000),
        },
      ],
      asked: [...session.asked, q.id],
    };
  };

  const answer = () => {
    if (!session || !current || picked === null) return;
    const sess = withPicked()!;
    const t = Date.now();
    setSession(sess);
    setPicked(null);
    const next = engine.nextQuestion(sess, refs, t);
    if (next) {
      setCurrent(next);
      setShownAt(t);
    } else void finish(sess);
  };

  // Câu đã chọn đáp án mà bấm «Dừng» vẫn được tính.
  const stop = () => {
    const sess = withPicked();
    if (!sess) return;
    if (sess !== session) {
      setSession(sess);
      setPicked(null);
      const next = engine.nextQuestion(sess, refs, Date.now());
      if (next) {
        setCurrent(next);
        setShownAt(Date.now());
      }
    }
    void finish(sess);
  };

  useEffect(() => {
    if (autoStart && !session) start();
    // Chỉ một lần khi mở trang.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (result && session) return <Result result={result} session={session} byId={byId} />;

  if (tooFew && session)
    return (
      <section class="stack" style={{ maxWidth: 'var(--content-w)', marginInline: 'auto' }}>
        <PageHead title="Chưa đủ câu để xếp lớp" />
        <Card>
          <div class="stack" style={{ gap: 'var(--sp-3)' }}>
            <h2 ref={head} tabIndex={-1}>
              Bạn mới làm {session.answers.length} câu
            </h2>
            <p>
              Cần ít nhất {MIN_FOR_RESULT} câu thì kết quả mới đáng tin: với vài câu, đoán trúng một
              hai câu cũng đủ làm kết quả lệch hẳn. Làm thêm{' '}
              {MIN_FOR_RESULT - session.answers.length} câu nữa (khoảng 2 phút), hoặc tự chọn cấp
              bắt đầu.
            </p>
            <div class={s.actions}>
              <Button
                variant="primary"
                big
                onClick={() => {
                  const t = Date.now();
                  // Hết giờ mà chưa đủ câu: cho thêm 5 phút để làm nốt.
                  const elapsed = (t - session.startedAt) / 1000;
                  const sess =
                    elapsed >= session.timeLimitSec - 30
                      ? { ...session, timeLimitSec: Math.ceil(elapsed) + 300 }
                      : session;
                  setSession(sess);
                  setTooFew(false);
                  if (!current || sess.asked.includes(current.id)) {
                    setCurrent(engine.nextQuestion(sess, refs, t));
                    setShownAt(t);
                  }
                }}
              >
                Làm tiếp
              </Button>
              <LinkButton variant="secondary" href={href('/goal')}>
                Tự chọn cấp
              </LinkButton>
            </div>
          </div>
        </Card>
      </section>
    );

  if (!session || !current)
    return (
      <section class="stack" style={{ maxWidth: 'var(--content-w)', marginInline: 'auto' }}>
        <PageHead
          title="Bài test xếp lớp"
          lead="Khoảng 10 phút, 20–30 câu: từ vựng, ngữ pháp, đọc và nghe. Câu hỏi tự điều chỉnh độ khó theo câu trả lời của bạn."
        />
        <Card>
          <div class="stack" style={{ gap: 'var(--sp-3)' }}>
            <h2 ref={head} tabIndex={-1}>
              Trước khi bắt đầu
            </h2>
            <ul>
              <li>Không cần chuẩn bị. Chưa biết thì chọn đáp án bạn đoán là đúng nhất.</li>
              <li>Câu nghe có nút loa, nghe lại được nhiều lần. Hãy bật loa hoặc đeo tai nghe.</li>
              <li>
                Hết 10 phút bài tự dừng và tính kết quả từ các câu đã làm. Dừng sớm thì cần ít nhất{' '}
                {MIN_FOR_RESULT} câu.
              </li>
              <li>
                Ngân hàng câu hỏi hiện có từ A0 tới {LV(bankLevels(refs).at(-1) ?? 'a2')}; các cấp
                cao hơn sẽ được bổ sung cùng nội dung.
              </li>
            </ul>
            <div class={s.actions}>
              <Button variant="primary" big onClick={start}>
                Bắt đầu test
              </Button>
              <LinkButton variant="secondary" href={href('/start')}>
                Bỏ qua, tự chọn cấp
              </LinkButton>
            </div>
          </div>
        </Card>
      </section>
    );

  const q = byId.get(current.id)!;
  const options = shuffledOptions(q);
  const elapsed = (now - session.startedAt) / 1000;
  const left = Math.max(0, session.timeLimitSec - elapsed);
  const n = session.answers.length + 1;
  return (
    <section class="stack" style={{ maxWidth: 'var(--content-w)', marginInline: 'auto' }}>
      <div class={s.qMeta}>
        <span>
          Câu {n} · khoảng {MIN_QUESTIONS}–{MAX_QUESTIONS} câu
        </span>
        <span>Còn {mmss(left)}</span>
      </div>
      <ProgressBar
        value={Math.min(1, session.answers.length / MIN_QUESTIONS)}
        label={`Đã làm ${session.answers.length} câu`}
      />
      <Card>
        <form
          class="stack"
          style={{ gap: 'var(--sp-3)' }}
          onSubmit={(e) => {
            e.preventDefault();
            answer();
          }}
        >
          <p class={s.optionSub}>{SKILL_VI[q.skill]}</p>
          <TaskText
            vi={q.prompt}
            ru={q.promptRu ?? placementPromptRu(q.prompt)}
            level={q.level}
            render={(main, lang) => (
              <h1
                ref={head}
                tabIndex={-1}
                style={{ fontSize: 'var(--fs-lg)' }}
                id="pq"
                lang={lang === 'ru' ? 'ru' : undefined}
              >
                {main}
              </h1>
            )}
          />
          {q.audio && (
            <div>
              <AudioButton
                text={q.audio.ru}
                voice={q.audio.voice}
                bucket="common"
                level={q.level}
                withText
                label="Nghe câu hỏi"
              />
              <SpeedControl level={q.level} />
            </div>
          )}
          {q.text && (
            <div class={s.passage} lang="ru">
              {q.text}
            </div>
          )}
          <fieldset style={{ border: 0, padding: 0, margin: 0 }} aria-labelledby="pq">
            <div class={s.options}>
              {options.map((o, i) => (
                <label key={o.text} class={s.option}>
                  <input
                    type="radio"
                    name={`pq-${q.id}`}
                    checked={picked === i}
                    onChange={() => setPicked(i)}
                  />
                  <span lang={/[а-яё]/i.test(o.text) ? 'ru' : undefined}>{o.text}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div class={s.actions}>
            <Button type="submit" variant="primary" big disabled={picked === null}>
              Câu tiếp theo
            </Button>
            <Button variant="ghost" onClick={stop}>
              Dừng và xem kết quả
            </Button>
          </div>
        </form>
      </Card>
    </section>
  );
}

const SKILLS: PlacementSkill[] = ['vocab', 'grammar', 'reading', 'listening'];

function Result({
  result,
  session,
  byId,
}: {
  result: PlacementResult;
  session: PlacementSession;
  byId: Map<string, PlacementItem>;
}) {
  const wrong = session.answers.filter((a) => !a.correct);
  const ok = session.answers.length - wrong.length;
  return (
    <section class="stack" style={{ maxWidth: 'var(--content-w)', marginInline: 'auto' }}>
      <PageHead title="Kết quả xếp lớp" />
      <Card>
        <div class="stack" style={{ gap: 'var(--sp-3)' }}>
          <p>Cấp gợi ý để bắt đầu</p>
          <p class={s.bigLevel}>{LV(result.overall.level)}</p>
          {result.capped && (
            <Note tone="gold" title="Nội dung cấp cao hơn đang được bổ sung">
              Bạn làm tốt ở khoảng {LV(result.capped.measured)}, nhưng hiện app mới có nội dung tới{' '}
              {LV(result.capped.maxContent)}. Hãy bắt đầu ở {LV(result.capped.maxContent)} và dùng
              bài kiểm tra vượt cấp để đi nhanh qua các Unit bạn đã biết.
            </Note>
          )}
          <p>
            Độ tin cậy: <strong>{confidenceVi(result.overall.confidence)}</strong> · đúng {ok}/
            {session.answers.length} câu
          </p>
          <p>{explainPlacement(result)}</p>
          <div class={s.skillGrid}>
            {SKILLS.map((k) => {
              const e = result.perSkill[k];
              return (
                <div key={k} class={s.skill}>
                  <p class={s.optionSub}>{SKILL_VI[k]}</p>
                  <p class={s.skillLevel}>{e ? LV(e.level) : '—'}</p>
                  <p class={s.optionSub}>
                    {e
                      ? `${e.answered} câu · tin cậy ${confidenceVi(e.confidence)}`
                      : 'chưa đủ câu'}
                  </p>
                </div>
              );
            })}
          </div>
          <div class={s.actions}>
            <Button variant="primary" big onClick={() => navigate('/goal')}>
              Đặt mục tiêu
            </Button>
            <LinkButton variant="secondary" href={href('/path')}>
              Xem lộ trình
            </LinkButton>
          </div>
        </div>
      </Card>
      {wrong.length > 0 && (
        <Card>
          <details>
            <summary>
              <strong>Xem lại {wrong.length} câu chưa đúng</strong>
            </summary>
            <ol class="stack" style={{ gap: 'var(--sp-3)', marginTop: 'var(--sp-3)' }}>
              {wrong.map((a) => {
                const q = byId.get(a.questionId)!;
                const right = q.options.find((o) => o.correct)!;
                return (
                  <li key={q.id}>
                    <p>
                      <strong>{q.prompt}</strong> <span class={s.optionSub}>({LV(q.level)})</span>
                    </p>
                    {q.text && (
                      <p lang="ru" class={s.optionSub}>
                        {q.text}
                      </p>
                    )}
                    {q.audio && (
                      <p lang="ru" class={s.optionSub}>
                        Bài nghe: {q.audio.ru}
                      </p>
                    )}
                    <p>
                      Đáp án:{' '}
                      <span lang={/[а-яё]/i.test(right.text) ? 'ru' : undefined}>{right.text}</span>
                    </p>
                    <p class={s.optionSub}>{q.explain}</p>
                  </li>
                );
              })}
            </ol>
          </details>
        </Card>
      )}
      <Note tone="info" title="Kết quả chỉ là gợi ý">
        Bạn có thể sửa cấp xuất phát khi đặt mục tiêu, và làm lại test bất cứ lúc nào.
      </Note>
    </section>
  );
}
