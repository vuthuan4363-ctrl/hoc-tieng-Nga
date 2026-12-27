/* eslint-disable react-hooks/exhaustive-deps -- mỗi lượt chơi chọn từ đúng một lần khi mở (component được gắn lại bằng key khi chơi lại); các effect chỉ chạy khi đổi câu. */
/**
 * Trò chơi (CLAUDE.md mục 7): Ghép cặp có tính giờ, Nghe và gõ, Săn trọng âm, Chuỗi cách,
 * Động từ chuyển động.
 * Mỗi trò nhận danh sách từ người học đã học và báo kết quả cho GamePlay.
 * Tính giờ của Ghép cặp là đồng hồ bấm giờ đếm lên (không đếm ngược gây áp lực).
 */
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { RuInput } from '../../components/RuInput';
import { SpeedControl } from '../../components/SpeedControl';
import { Button, cls } from '../../components/ui';
import { Snail, Volume2 } from 'lucide-preact';
import { play } from '../../lib/audio';
import { slowerThan, speedFor } from '../../lib/audioSpeed';
import {
  CASE_INFO,
  SETTINGS,
  accusativeNote,
  caseForms,
  caseOptions,
  caseSteps,
  clock,
  gradeListen,
  listenHint,
  matchRounds,
  motionAnswer,
  pickWords,
  sameForm,
  shuffle,
  type Difficulty,
  type GameWord,
} from '../../lib/games';
import { gradeText, type Verdict } from '../../lib/grading';
import { isRuVowel, stressedVowelIndex, stripStress } from '../../lib/russian';
import { AudioButton } from '../../components/AudioButton';
import { MODE_LABEL, MotionScene, ROUTE_LABEL } from './MotionScene';
import { CheckButton, ChromeContext } from '../exercises/chrome';
import { Feedback } from '../exercises/Feedback';
import s from '../exercises/Exercise.module.css';
import g from './Games.module.css';

export interface GameResult {
  correct: number;
  total: number;
  seconds: number;
  missed: GameWord[];
  hit: string[];
}

export interface GameProps {
  pool: GameWord[];
  difficulty: Difficulty;
  rand: () => number;
  weak: string[];
  footer: HTMLElement | null;
  onProgress: (done: number, total: number, counter?: string) => void;
  onFinish: (r: GameResult) => void;
}

function useStopwatch(running: boolean): number {
  const start = useRef(Date.now());
  const [sec, setSec] = useState(0);
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setSec(Math.floor((Date.now() - start.current) / 1000)), 1000);
    return () => clearInterval(t);
  }, [running]);
  return sec;
}

/* ------------------------------ Ghép cặp ------------------------------ */

export function MatchGame({ pool, difficulty, rand, weak, onProgress, onFinish }: GameProps) {
  const cfg = SETTINGS.match[difficulty];
  const rounds = useMemo(() => matchRounds(pool, cfg.pairs, cfg.rounds, rand, weak), []);
  const right = useMemo(() => rounds.map((r) => shuffle(r, rand)), [rounds]);
  const total = rounds.reduce((n, r) => n + r.length, 0);
  const [ri, setRi] = useState(0);
  const [sel, setSel] = useState<string | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const [shake, setShake] = useState<string | null>(null);
  const missed = useRef(new Map<string, GameWord>());
  const matched = useRef(0);
  const start = useRef(Date.now());
  const sec = useStopwatch(true);
  const [announce, setAnnounce] = useState('');

  const round = rounds[ri]!;
  useEffect(() => {
    onProgress(matched.current, total, `⏱ ${clock(sec)}`);
  }, [sec, done.length, ri]);

  const pickRu = (id: string) => setSel(id);
  const pickVi = (w: GameWord) => {
    if (!sel) {
      setAnnounce('Chọn một từ tiếng Nga trước.');
      return;
    }
    const ru = round.find((x) => x.id === sel)!;
    if (ru.vi === w.vi) {
      const next = [...done, ru.id];
      matched.current++;
      setDone(next);
      setSel(null);
      setAnnounce(`Đúng: ${stripStress(ru.ru)} — ${ru.vi}.`);
      if (next.length === round.length) {
        if (ri + 1 < rounds.length) {
          setRi(ri + 1);
          setDone([]);
          setAnnounce(`Vòng ${ri + 2}/${rounds.length}.`);
        } else {
          const seconds = Math.round((Date.now() - start.current) / 1000);
          const all = rounds.flat();
          onFinish({
            correct: total - missed.current.size,
            total,
            seconds,
            missed: [...missed.current.values()],
            hit: all.filter((x) => !missed.current.has(x.id)).map((x) => x.id),
          });
        }
      }
    } else {
      missed.current.set(ru.id, ru);
      setShake(w.id);
      setTimeout(() => setShake(null), 350);
      setAnnounce(`Chưa đúng: «${stripStress(ru.ru)}» không phải «${w.vi}».`);
    }
  };

  return (
    <div class={s.ex}>
      <p class={s.instruction}>
        Ghép từ tiếng Nga với nghĩa tiếng Việt · vòng {ri + 1}/{rounds.length}
      </p>
      <div class={s.matchGrid}>
        <ul class={s.matchCol} aria-label="Từ tiếng Nga">
          {round.map((w) => (
            <li key={w.id}>
              <button
                type="button"
                class={s.matchBtn}
                lang="ru"
                aria-pressed={sel === w.id}
                disabled={done.includes(w.id)}
                onClick={() => pickRu(w.id)}
              >
                {w.ru}
              </button>
            </li>
          ))}
        </ul>
        <ul class={s.matchCol} aria-label="Nghĩa tiếng Việt">
          {right[ri]!.map((w) => (
            <li key={w.id}>
              <button
                type="button"
                class={cls(s.matchBtn, shake === w.id && s.shake)}
                disabled={done.includes(w.id)}
                onClick={() => pickVi(w)}
              >
                {w.vi}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <p class="visually-hidden" role="status" aria-live="polite">
        {announce}
      </p>
    </div>
  );
}

/* ------------------------------ Nghe và gõ ------------------------------ */

export function ListenGame({
  pool,
  difficulty,
  rand,
  weak,
  footer,
  onProgress,
  onFinish,
}: GameProps) {
  const n = SETTINGS.listen[difficulty].rounds;
  const words = useMemo(() => pickWords(pool, n, rand, weak), []);
  const [i, setI] = useState(0);
  const [value, setValue] = useState('');
  const [res, setRes] = useState<{ verdict: Verdict; messages: string[] } | null>(null);
  const missed = useRef<GameWord[]>([]);
  const hit = useRef<string[]>([]);
  const start = useRef(Date.now());
  const w = words[i]!;
  const req = { text: w.ru, bucket: w.level, voice: w.voice };

  // Chỉ báo tiến độ và phát âm ở đây. Xoá ô gõ nằm trong next(): effect chạy sau lần vẽ đầu, nếu xoá ở đây thì chữ
  // người học gõ nhanh trước khi effect chạy sẽ mất (DECISIONS mục 42).
  useEffect(() => {
    onProgress(i, n);
    void play(req);
  }, [i]);

  const check = () => {
    const r = gradeListen(value, w);
    if (r.verdict === 'wrong') missed.current.push(w);
    else hit.current.push(w.id);
    setRes({
      verdict: r.verdict,
      // Đáp án đúng đã hiện riêng bên dưới → bỏ câu «Chưa đúng. Đáp án: …» chung.
      messages: r.feedback.map((f) => f.message).filter((m) => !m.startsWith('Chưa đúng. Đáp án')),
    });
  };
  const next = () => {
    if (i + 1 < n) {
      setValue('');
      setRes(null);
      setI(i + 1);
    } else
      onFinish({
        correct: hit.current.length,
        total: n,
        seconds: Math.round((Date.now() - start.current) / 1000),
        missed: missed.current,
        hit: hit.current,
      });
  };

  return (
    <ChromeContext.Provider
      value={{ footer, onContinue: next, continueLabel: i + 1 < n ? 'Tiếp tục' : 'Xem kết quả' }}
    >
      <div class={s.ex}>
        <p class={s.instruction}>Nghe rồi gõ lại từ tiếng Nga (không cần dấu trọng âm).</p>
        <div class={g.listenRow}>
          {/* Không dùng AudioButton: tên của nút đó chứa chính từ cần đoán. */}
          <Button
            variant="soft"
            class="audio-round"
            iconOnly
            aria-label="Nghe lại"
            onClick={() => void play(req)}
          >
            <Volume2 size={24} aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            onClick={() => void play({ ...req, rate: slowerThan(speedFor(w.level)) })}
          >
            <Snail size={18} aria-hidden="true" />
            Nghe chậm
          </Button>
        </div>
        <SpeedControl level={w.level} />
        {difficulty === 'easy' && <p class="muted">{listenHint(w)}</p>}
        <RuInput
          key={i}
          label="Bạn nghe thấy gì?"
          value={value}
          onInput={setValue}
          disabled={!!res}
          onEnter={() => !res && value.trim() && check()}
        />
        {!res && <CheckButton disabled={!value.trim()} onClick={check} />}
        {res && (
          <Feedback
            verdict={res.verdict}
            messages={res.verdict === 'correct' ? [] : res.messages}
            expected={w.ru}
            explain={`«${w.ru}» — ${w.vi}.`}
            bucket={w.level}
          />
        )}
      </div>
    </ChromeContext.Provider>
  );
}

/* ------------------------------ Săn trọng âm ------------------------------ */

export function StressGame({
  pool,
  difficulty,
  rand,
  weak,
  footer,
  onProgress,
  onFinish,
}: GameProps) {
  const n = SETTINGS.stress[difficulty].rounds;
  const words = useMemo(() => pickWords(pool, n, rand, weak), []);
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const missed = useRef<GameWord[]>([]);
  const hit = useRef<string[]>([]);
  const start = useRef(Date.now());
  const w = words[i]!;
  const answer = stressedVowelIndex(w.ru)!;

  useEffect(() => onProgress(i, n), [i]);

  const choose = (v: number) => {
    if (pick !== null) return;
    setPick(v);
    if (v === answer) hit.current.push(w.id);
    else missed.current.push(w);
    void play({ text: w.ru, bucket: w.level, voice: w.voice });
  };
  const next = () => {
    if (i + 1 < n) {
      setPick(null);
      setI(i + 1);
    } else
      onFinish({
        correct: hit.current.length,
        total: n,
        seconds: Math.round((Date.now() - start.current) / 1000),
        missed: missed.current,
        hit: hit.current,
      });
  };

  let v = -1;
  return (
    <ChromeContext.Provider
      value={{ footer, onContinue: next, continueLabel: i + 1 < n ? 'Tiếp tục' : 'Xem kết quả' }}
    >
      <div class={s.ex}>
        <p class={s.instruction}>Bấm vào nguyên âm được nhấn.</p>
        <p class={g.meaning}>{w.vi}</p>
        <div
          class={cls(s.stressWord, g.bigWord)}
          role="group"
          aria-label={`Từ: ${stripStress(w.ru)}`}
          lang="ru"
        >
          {[...stripStress(w.ru)].map((ch, ci) => {
            if (!isRuVowel(ch))
              return (
                <span key={ci} class={s.cons} aria-hidden="true">
                  {ch}
                </span>
              );
            const idx = ++v;
            return (
              <button
                key={`${i}-${ci}`}
                type="button"
                class={cls(
                  s.vowel,
                  pick !== null && idx === answer && s.optCorrect,
                  pick === idx && idx !== answer && s.optWrong,
                )}
                aria-label={`nguyên âm ${ch}, thứ ${idx + 1}`}
                aria-pressed={pick === idx}
                disabled={pick !== null}
                onClick={() => choose(idx)}
              >
                {ch}
              </button>
            );
          })}
        </div>
        {pick !== null && (
          <Feedback
            verdict={pick === answer ? 'correct' : 'wrong'}
            expected={w.ru}
            explain={`Trọng âm rơi vào nguyên âm thứ ${answer + 1}: «${w.ru}» (${w.vi}).`}
            bucket={w.level}
          />
        )}
      </div>
    </ChromeContext.Provider>
  );
}

/* ------------------------------ Chuỗi cách ------------------------------ */

type StepResult = { form: string; verdict: Verdict };

export function CasesGame({
  pool,
  difficulty,
  rand,
  weak,
  footer,
  onProgress,
  onFinish,
}: GameProps) {
  const cfg = SETTINGS.cases[difficulty];
  const steps = caseSteps(cfg.number);
  const words = useMemo(() => pickWords(pool, cfg.nouns, rand, weak), []);
  const total = words.length * steps.length;
  const [wi, setWi] = useState(0);
  const [si, setSi] = useState(0);
  const [done, setDone] = useState<Record<number, StepResult>>({});
  const [value, setValue] = useState('');
  const [res, setRes] = useState<{ verdict: Verdict; messages: string[]; picked?: string } | null>(
    null,
  );
  const missed = useRef(new Map<string, GameWord>());
  const hit = useRef(0);
  const start = useRef(Date.now());
  const w = words[wi]!;
  const forms = caseForms(w, cfg.number)!;
  const ci = steps[si]!;
  const answer = forms[ci]!;
  const options = useMemo(
    () => (cfg.input === 'choice' ? caseOptions(forms, ci, rand) : []),
    [wi, si],
  );
  const numLabel = cfg.number === 'sg' ? 'số ít' : 'số nhiều';

  useEffect(
    () =>
      onProgress(wi * steps.length + si, total, `Từ ${wi + 1}/${words.length} · cách ${ci + 1}`),
    [wi, si],
  );

  const record = (verdict: Verdict, messages: string[], picked?: string) => {
    if (verdict === 'wrong') missed.current.set(w.id, w);
    else hit.current++;
    setDone({ ...done, [ci]: { form: answer, verdict } });
    setRes({ verdict, messages, picked });
  };
  const choose = (opt: string) => {
    if (res) return;
    record(sameForm(opt, answer) ? 'correct' : 'wrong', [], opt);
  };
  const check = () => {
    const r = gradeText(value, [answer]);
    record(
      r.verdict,
      r.feedback.map((f) => f.message).filter((m) => !m.startsWith('Chưa đúng. Đáp án')),
    );
  };
  const next = () => {
    setValue('');
    setRes(null);
    if (si + 1 < steps.length) return setSi(si + 1);
    if (wi + 1 < words.length) {
      setDone({});
      setSi(0);
      setWi(wi + 1);
      return;
    }
    const all = words.map((x) => x.id);
    onFinish({
      correct: hit.current,
      total,
      seconds: Math.round((Date.now() - start.current) / 1000),
      missed: [...missed.current.values()],
      hit: all.filter((id) => !missed.current.has(id)),
    });
  };
  const lastStep = si + 1 === steps.length && wi + 1 === words.length;
  const note = ci === 3 ? accusativeNote(forms, cfg.number) : null;
  const explain = [`Cách ${ci + 1} ${numLabel} của «${w.ru}»: «${answer}».`, note]
    .filter(Boolean)
    .join(' ');

  return (
    <ChromeContext.Provider
      value={{
        footer,
        onContinue: next,
        continueLabel: lastStep
          ? 'Xem kết quả'
          : si + 1 === steps.length
            ? 'Từ tiếp theo'
            : 'Tiếp tục',
      }}
    >
      <div class={s.ex}>
        <p class={s.instruction}>
          {cfg.input === 'choice' ? 'Chọn' : 'Gõ'} dạng đúng của danh từ ở từng cách ({numLabel}).
        </p>
        <div class={g.caseHead}>
          <span lang="ru" class={g.caseWord}>
            {w.ru}
          </span>
          <AudioButton text={w.ru} bucket={w.level} voice={w.voice} small />
          <span class={g.caseMeaning}>{w.vi}</span>
        </div>
        <ol class={g.chain} aria-label={`Sáu cách ${numLabel} của ${stripStress(w.ru)}`}>
          {CASE_INFO.map((c, i) => {
            const given = cfg.number === 'sg' && i === 0;
            const d = done[i];
            const current = i === ci && !d;
            return (
              <li
                key={i}
                class={cls(
                  g.chainRow,
                  current && g.chainNow,
                  d && (d.verdict === 'wrong' ? g.chainBad : g.chainOk),
                )}
                aria-current={current ? 'step' : undefined}
              >
                <span class={g.chainNum} aria-hidden="true">
                  {c.n}
                </span>
                <span class={g.chainQ}>
                  <span class="visually-hidden">Cách {c.n}: </span>
                  <span lang="ru">{c.q}</span>
                </span>
                <span class={g.chainForm} lang="ru">
                  {given ? forms[0] : d ? d.form : current ? '?' : '…'}
                </span>
              </li>
            );
          })}
        </ol>
        {cfg.input === 'choice' ? (
          <div class={g.caseOpts} role="group" aria-label={`Cách ${ci + 1}: chọn dạng đúng`}>
            {options.map((o) => (
              <button
                key={o}
                type="button"
                lang="ru"
                class={cls(
                  g.caseOpt,
                  res && sameForm(o, answer) && s.optCorrect,
                  res && res.picked === o && !sameForm(o, answer) && s.optWrong,
                )}
                disabled={!!res}
                onClick={() => choose(o)}
              >
                {o}
              </button>
            ))}
          </div>
        ) : (
          <>
            <RuInput
              key={`${wi}-${si}`}
              label={`Cách ${ci + 1} (${CASE_INFO[ci]!.q})`}
              value={value}
              onInput={setValue}
              disabled={!!res}
              onEnter={() => !res && value.trim() && check()}
            />
            {!res && <CheckButton disabled={!value.trim()} onClick={check} />}
          </>
        )}
        {res && (
          <Feedback
            verdict={res.verdict}
            messages={res.verdict === 'correct' ? [] : res.messages}
            expected={answer}
            explain={explain}
          />
        )}
      </div>
    </ChromeContext.Provider>
  );
}

/**
 * «Động từ chuyển động»: nhìn hình đường đi (một hướng / đi rồi về / nhiều lần / qua lại × cách di chuyển)
 * và chọn động từ đúng cho câu. Mức dễ, vừa hiện bản dịch; mức khó chỉ hiện sau khi trả lời.
 */
export function MotionGame({
  pool,
  difficulty,
  rand,
  weak,
  footer,
  onProgress,
  onFinish,
}: GameProps) {
  const cfg = SETTINGS.motion[difficulty];
  const rounds = useMemo(() => pickWords(pool, Math.min(cfg.rounds, pool.length), rand, weak), []);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const missed = useRef(new Map<string, GameWord>());
  const hit = useRef<string[]>([]);
  const start = useRef(Date.now());
  const w = rounds[i]!;
  const m = w.motion!;
  const answer = motionAnswer(m);
  const options = useMemo(() => shuffle(m.options, rand), [i]);
  const [before, after] = m.text.split('[[0]]') as [string, string];

  useEffect(() => onProgress(i, rounds.length), [i]);

  const choose = (text: string) => {
    if (picked) return;
    setPicked(text);
    if (text === answer) hit.current.push(w.id);
    else missed.current.set(w.id, w);
  };
  const next = () => {
    setPicked(null);
    if (i + 1 < rounds.length) return setI(i + 1);
    onFinish({
      correct: hit.current.length,
      total: rounds.length,
      seconds: Math.round((Date.now() - start.current) / 1000),
      missed: [...missed.current.values()],
      hit: hit.current.filter((id) => !missed.current.has(id)),
    });
  };
  const right = m.options.find((o) => o.correct)!;
  const chosen = m.options.find((o) => o.text === picked);
  const ok = picked === answer;

  return (
    <ChromeContext.Provider
      value={{
        footer,
        onContinue: next,
        continueLabel: i + 1 === rounds.length ? 'Xem kết quả' : 'Tiếp tục',
      }}
    >
      <div class={s.ex}>
        <p class={s.instruction}>Nhìn hình đường đi rồi chọn động từ đúng.</p>
        <figure class={g.motionFig}>
          <MotionScene route={m.route} mode={m.mode} />
          <figcaption class={g.motionCap}>
            <strong>{ROUTE_LABEL[m.route]}</strong> · {MODE_LABEL[m.mode]}
          </figcaption>
        </figure>
        <p class={g.motionText} lang="ru">
          {before}
          <span class={cls(g.motionGap, picked && (ok ? g.motionGapOk : g.motionGapBad))}>
            {picked ? answer : '…'}
          </span>
          {after}
          {picked && (
            <>
              {' '}
              <AudioButton text={w.ru} bucket={w.level} voice={w.voice} small />
            </>
          )}
        </p>
        {(difficulty !== 'hard' || picked) && <p class="muted">{m.translation}</p>}
        <div class={g.caseOpts} role="group" aria-label="Chọn động từ">
          {options.map((o) => (
            <button
              key={o.text}
              type="button"
              lang="ru"
              class={cls(
                g.caseOpt,
                picked && o.correct && s.optCorrect,
                picked === o.text && !o.correct && s.optWrong,
              )}
              disabled={!!picked}
              onClick={() => choose(o.text)}
            >
              {o.text}
            </button>
          ))}
        </div>
        {picked && (
          <Feedback
            verdict={ok ? 'correct' : 'wrong'}
            messages={ok || !chosen ? [] : [chosen.explain]}
            expected={w.ru}
            explain={right.explain}
          />
        )}
      </div>
    </ChromeContext.Provider>
  );
}
