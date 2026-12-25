/** Bài tập sắp xếp và bấm chọn: nối cặp, xếp từ thành câu, xếp đoạn văn, đánh trọng âm. */
import { ArrowDown, ArrowUp } from 'lucide-preact';
import { useMemo, useState } from 'preact/hooks';
import type { Exercise } from '../../../content/schema';
import { AudioButton } from '../../components/AudioButton';
import { RuText } from '../../components/RuText';
import { Button, cls } from '../../components/ui';
import {
  explainMatch,
  explainParagraphOrder,
  explainStress,
  MATCH_LABELS,
  matchKind,
  sameRight,
} from '../../lib/explain';
import { gradeOrder, gradeText, type TextGrade } from '../../lib/grading';
import { t } from '../../lib/i18n';
import { isRuVowel, stressedVowelIndex, stripStress } from '../../lib/russian';
import { CheckButton } from './chrome';
import { Feedback } from './Feedback';
import { matchRightIsRu } from '../../lib/tapText';
import { useTapAudio } from './tapAudio';
import { seededShuffle, verdictOf, type ExProps } from './shared';
import s from './Exercise.module.css';

type Match = Extract<Exercise, { type: 'match' }>;

export function MatchExercise({ ex, onDone }: ExProps<Match>) {
  const tap = useTapAudio(ex);
  const rights = useMemo(
    () =>
      seededShuffle(
        ex.pairs.map((_, i) => i),
        ex.id,
      ),
    [ex],
  );
  const [left, setLeft] = useState<number | null>(null);
  /** Cặp đã nối, theo cột trái và cột phải (hai mục phải trùng chữ thì nối mục nào cũng được). */
  const [matchedL, setMatchedL] = useState<number[]>([]);
  const [matchedR, setMatchedR] = useState<number[]>([]);
  const [wrongFlash, setWrongFlash] = useState<number | null>(null);
  /** Các lần nối nhầm, mỗi lần một lời giải thích (không lặp). */
  const [confusions, setConfusions] = useState<string[]>([]);
  const [errors, setErrors] = useState(0);
  const [msg, setMsg] = useState('');
  const done = matchedL.length === ex.pairs.length;
  const kind = matchKind(ex);
  const labels = MATCH_LABELS[kind];
  // Cột phải là chữ Nga (cặp cứng ↔ mềm, НСВ ↔ СВ…) thì đánh dấu lang để đọc đúng.
  const rightLang = matchRightIsRu(ex.pairs) ? 'ru' : undefined;

  const pickRight = (r: number) => {
    if (left === null) {
      setMsg('Hãy chọn một mục ở cột trái trước.');
      return;
    }
    if (r === left || sameRight(ex.pairs, r, left)) {
      const mL = [...matchedL, left];
      setMatchedL(mL);
      setMatchedR([...matchedR, r]);
      setLeft(null);
      setMsg(`Đúng: ${ex.pairs[left]!.left} — ${ex.pairs[left]!.right}`);
      if (mL.length === ex.pairs.length) {
        const score = Math.max(0, (ex.pairs.length - errors) / ex.pairs.length);
        onDone({
          score,
          verdict: errors === 0 ? 'correct' : verdictOf(score),
          answer: `${errors} lần nối sai`,
          expected: ex.pairs.map((p) => `${p.left} — ${p.right}`).join('; '),
          explanation: confusions.join(' '),
        });
      }
    } else {
      const why = explainMatch(ex.pairs, left, r);
      setErrors((e) => e + 1);
      setConfusions((c) => (c.includes(why) ? c : [...c, why]));
      setWrongFlash(r);
      setMsg(`Chưa khớp. ${why} Chọn lại nhé.`);
      setTimeout(() => setWrongFlash(null), 400);
    }
  };

  return (
    <div class={s.ex}>
      <p class="visually-hidden">{labels.hint}</p>
      <div class={s.matchGrid}>
        <ul class={s.matchCol} aria-label={labels.left}>
          {ex.pairs.map((p, i) => (
            <li key={i}>
              <button
                type="button"
                class={s.matchBtn}
                lang="ru"
                aria-pressed={left === i}
                disabled={matchedL.includes(i)}
                onClick={() => {
                  setLeft(i);
                  tap?.(p.left);
                }}
              >
                {p.left}
              </button>
            </li>
          ))}
        </ul>
        <ul class={s.matchCol} aria-label={labels.right}>
          {rights.map((r) => (
            <li key={r}>
              <button
                type="button"
                class={cls(s.matchBtn, wrongFlash === r && s.shake)}
                lang={rightLang}
                disabled={matchedR.includes(r)}
                onClick={() => {
                  if (rightLang) tap?.(ex.pairs[r]!.right);
                  pickRight(r);
                }}
              >
                {ex.pairs[r]!.right}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <p aria-live="polite" class="muted">
        {msg}
      </p>
      {done && (
        <Feedback
          verdict={errors === 0 ? 'correct' : 'almost'}
          messages={
            errors
              ? [`Bạn đã nối nhầm ${errors} lần trước khi đúng:`, ...confusions.slice(0, 4)]
              : []
          }
        />
      )}
    </div>
  );
}

type OrderWords = Extract<Exercise, { type: 'order-words' }>;

export function OrderWordsExercise({ ex, bucket, onDone }: ExProps<OrderWords>) {
  const tap = useTapAudio(ex);
  const words = useMemo(() => ex.sentence.split(/\s+/), [ex]);
  const bank = useMemo(
    () =>
      seededShuffle(
        words.map((_, i) => i),
        ex.id,
      ),
    [ex, words],
  );
  const [line, setLine] = useState<number[]>([]);
  const [grade, setGrade] = useState<TextGrade | null>(null);
  const check = () => {
    const answer = line.map((i) => words[i]).join(' ');
    const g = gradeText(answer, [ex.sentence, ...ex.alternatives]);
    setGrade(g);
    onDone({
      score: g.correct ? 1 : 0,
      verdict: g.verdict,
      answer,
      expected: ex.sentence,
      explanation: g.feedback.map((f) => f.message).join(' '),
    });
  };
  return (
    <div class={s.ex}>
      <p class={s.translation}>«{ex.translation}»</p>
      <ul
        class={cls(s.chips, s.answerLine)}
        aria-label="Câu của bạn (bấm vào từ để bỏ ra)"
        lang="ru"
      >
        {line.length === 0 && <li class="muted">Bấm các từ bên dưới theo đúng thứ tự</li>}
        {line.map((i) => (
          <li key={i}>
            <button
              type="button"
              class={s.chip}
              disabled={!!grade}
              onClick={() => setLine(line.filter((x) => x !== i))}
            >
              {words[i]}
            </button>
          </li>
        ))}
      </ul>
      <ul class={s.chips} aria-label="Các từ có sẵn" lang="ru">
        {bank
          .filter((i) => !line.includes(i))
          .map((i) => (
            <li key={i}>
              <button
                type="button"
                class={s.chip}
                disabled={!!grade}
                onClick={() => {
                  setLine([...line, i]);
                  tap?.(words[i]!);
                }}
              >
                {words[i]}
              </button>
            </li>
          ))}
      </ul>
      {!grade ? (
        <div class="row">
          <CheckButton disabled={line.length !== words.length} onClick={check} />
          <Button variant="ghost" disabled={!line.length} onClick={() => setLine([])}>
            {t('ex.reset')}
          </Button>
        </div>
      ) : (
        <>
          <Feedback
            verdict={grade.verdict}
            messages={grade.feedback.map((f) => f.message)}
            expected={ex.sentence}
          />
          <div class="row">
            <AudioButton text={ex.sentence} bucket={bucket} withText label="Nghe câu đúng" />
          </div>
        </>
      )}
    </div>
  );
}

type OrderParagraph = Extract<Exercise, { type: 'order-paragraph' }>;

export function OrderParagraphExercise({ ex, bucket, onDone }: ExProps<OrderParagraph>) {
  const [order, setOrder] = useState(() =>
    seededShuffle(
      ex.items.map((_, i) => i),
      ex.id,
    ),
  );
  const [checked, setChecked] = useState(false);
  const [announce, setAnnounce] = useState('');
  const move = (pos: number, d: -1 | 1) => {
    const j = pos + d;
    if (j < 0 || j >= order.length) return;
    const next = [...order];
    [next[pos], next[j]] = [next[j]!, next[pos]!];
    setOrder(next);
    setAnnounce(`Đã chuyển câu tới vị trí ${j + 1}.`);
    requestAnimationFrame(() =>
      document.getElementById(`${ex.id}-item-${next[j]}-${d < 0 ? 'up' : 'down'}`)?.focus(),
    );
  };
  const expected = ex.items.map((_, i) => i);
  const correctPositions = order.filter((v, i) => v === i).length;
  const score = gradeOrder(order, expected) ? 1 : correctPositions / order.length;
  return (
    <div class={s.ex}>
      <ol class={s.orderList} aria-label="Các câu (dùng nút mũi tên để đổi thứ tự)">
        {order.map((itemIdx, pos) => (
          <li
            key={itemIdx}
            class={cls(s.orderItem, checked && (itemIdx === pos ? s.optCorrect : s.optWrong))}
          >
            <span aria-hidden="true">{pos + 1}.</span>
            <RuText class={s.orderText} text={ex.items[itemIdx]!} plain={!checked} lang="ru" />
            {!checked && (
              <>
                <Button
                  id={`${ex.id}-item-${itemIdx}-up`}
                  iconOnly
                  small
                  variant="ghost"
                  aria-label={`Chuyển lên: ${ex.items[itemIdx]}`}
                  disabled={pos === 0}
                  onClick={() => move(pos, -1)}
                >
                  <ArrowUp size={18} aria-hidden="true" />
                </Button>
                <Button
                  id={`${ex.id}-item-${itemIdx}-down`}
                  iconOnly
                  small
                  variant="ghost"
                  aria-label={`Chuyển xuống: ${ex.items[itemIdx]}`}
                  disabled={pos === order.length - 1}
                  onClick={() => move(pos, 1)}
                >
                  <ArrowDown size={18} aria-hidden="true" />
                </Button>
              </>
            )}
          </li>
        ))}
      </ol>
      <p class="visually-hidden" aria-live="polite">
        {announce}
      </p>
      {!checked ? (
        <CheckButton
          onClick={() => {
            setChecked(true);
            onDone({
              score,
              verdict: verdictOf(score),
              answer: order.join(','),
              expected: ex.items.join(' / '),
              explanation: explainParagraphOrder(ex.items, order).join(' '),
            });
          }}
        />
      ) : (
        <>
          <Feedback
            verdict={verdictOf(score)}
            messages={[
              `${correctPositions}/${order.length} câu đúng vị trí.`,
              ...explainParagraphOrder(ex.items, order),
            ]}
          />
          <ol>
            {ex.items.map((it, i) => (
              <li key={i} class="row">
                <AudioButton text={it} bucket={bucket} small />
                <RuText text={it} lang="ru" />
                {ex.translation && <span class="muted">— {ex.translation[i]}</span>}
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  );
}

type Stress = Extract<Exercise, { type: 'stress' }>;

export function StressExercise({ ex, bucket, onDone }: ExProps<Stress>) {
  const [picks, setPicks] = useState<(number | null)[]>(() => ex.words.map(() => null));
  const answers = ex.words.map((w) => stressedVowelIndex(w)!);
  const all = picks.every((p) => p !== null);
  const pick = (wi: number, vi: number) => {
    if (picks[wi] !== null) return;
    const next = picks.map((p, j) => (j === wi ? vi : p));
    setPicks(next);
    if (next.every((p) => p !== null)) {
      const right = next.filter((p, j) => p === answers[j]).length;
      const score = right / ex.words.length;
      onDone({
        score,
        verdict: verdictOf(score),
        answer: next.join(','),
        expected: ex.words.join(', '),
        explanation: [
          ...next.flatMap((p, j) => (p === answers[j] ? [] : [explainStress(ex.words[j]!, p!)])),
          ex.explain ?? '',
        ]
          .join(' ')
          .trim(),
      });
    }
  };
  return (
    <div class={s.ex}>
      {ex.words.map((w, wi) => {
        let v = -1;
        const p = picks[wi];
        return (
          <div key={wi} class="row">
            <div
              class={s.stressWord}
              role="group"
              aria-label={`Từ ${wi + 1}: ${stripStress(w)}`}
              lang="ru"
            >
              {[...stripStress(w)].map((ch, ci) => {
                if (!isRuVowel(ch))
                  return (
                    <span key={ci} class={s.cons} aria-hidden="true">
                      {ch}
                    </span>
                  );
                const idx = ++v;
                const isAns = idx === answers[wi];
                return (
                  <button
                    key={ci}
                    type="button"
                    class={cls(
                      s.vowel,
                      p !== null && isAns && s.optCorrect,
                      p === idx && !isAns && s.optWrong,
                    )}
                    aria-label={`nguyên âm ${ch}, thứ ${idx + 1}`}
                    aria-pressed={p === idx}
                    disabled={p !== null}
                    onClick={() => pick(wi, idx)}
                  >
                    {ch}
                  </button>
                );
              })}
            </div>
            {p !== null && (
              <>
                <span aria-live="polite">{p === answers[wi] ? '✓ Đúng' : `Chưa đúng → ${w}`}</span>
                <AudioButton text={w} bucket={bucket} small />
              </>
            )}
          </div>
        );
      })}
      {all && (
        <Feedback
          verdict={verdictOf(picks.filter((p, j) => p === answers[j]).length / ex.words.length)}
          messages={[
            `Đúng ${picks.filter((p, j) => p === answers[j]).length}/${ex.words.length} từ.`,
            ...picks.flatMap((p, j) =>
              p === answers[j] || p === null ? [] : [explainStress(ex.words[j]!, p)],
            ),
          ]}
          explain={ex.explain}
        />
      )}
    </div>
  );
}
