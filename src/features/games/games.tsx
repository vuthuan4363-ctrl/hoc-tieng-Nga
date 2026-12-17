/* eslint-disable react-hooks/exhaustive-deps -- mỗi lượt chơi chọn từ đúng một lần khi mở (component được gắn lại bằng key khi chơi lại); các effect chỉ chạy khi đổi câu. */
/**
 * Ba trò chơi đầu tiên (CLAUDE.md mục 7): Ghép cặp có tính giờ, Nghe và gõ, Săn trọng âm.
 * Mỗi trò nhận danh sách từ người học đã học và báo kết quả cho GamePlay.
 * Tính giờ của Ghép cặp là đồng hồ bấm giờ đếm lên (không đếm ngược gây áp lực).
 */
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { RuInput } from '../../components/RuInput';
import { Button, cls } from '../../components/ui';
import { Snail, Volume2 } from 'lucide-preact';
import { SLOW_RATE, play } from '../../lib/audio';
import {
  SETTINGS,
  clock,
  gradeListen,
  listenHint,
  matchRounds,
  pickWords,
  shuffle,
  type Difficulty,
  type GameWord,
} from '../../lib/games';
import type { Verdict } from '../../lib/grading';
import { isRuVowel, stressedVowelIndex, stripStress } from '../../lib/russian';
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

  useEffect(() => {
    onProgress(i, n);
    setValue('');
    setRes(null);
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
    if (i + 1 < n) setI(i + 1);
    else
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
          <Button variant="ghost" onClick={() => void play({ ...req, rate: SLOW_RATE })}>
            <Snail size={18} aria-hidden="true" />
            Nghe chậm
          </Button>
        </div>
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

  useEffect(() => {
    onProgress(i, n);
    setPick(null);
  }, [i]);

  const choose = (v: number) => {
    if (pick !== null) return;
    setPick(v);
    if (v === answer) hit.current.push(w.id);
    else missed.current.push(w);
    void play({ text: w.ru, bucket: w.level, voice: w.voice });
  };
  const next = () => {
    if (i + 1 < n) setI(i + 1);
    else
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
