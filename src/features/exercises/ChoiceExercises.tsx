/** Trắc nghiệm, nghe rồi chọn, phân biệt cặp âm tối thiểu, đúng/sai/không có thông tin, chọn thể động từ. */
import { useEffect, useState } from 'preact/hooks';
import type { Exercise } from '../../../content/schema';
import { AudioButton } from '../../components/AudioButton';
import { RuText } from '../../components/RuText';
import { Button, cls } from '../../components/ui';
import { gradeChoices } from '../../lib/grading';
import { t } from '../../lib/i18n';
import { stripStress } from '../../lib/russian';
import { CheckButton, useChrome } from './chrome';
import { Feedback } from './Feedback';
import { verdictOf, seededShuffle, type ExProps } from './shared';
import s from './Exercise.module.css';

type Mcq = Extract<Exercise, { type: 'mcq' | 'listen-choose' }>;

export function McqExercise({ ex, bucket, onDone }: ExProps<Mcq>) {
  const multiple = ex.type === 'mcq' && ex.multiple;
  const [order] = useState(() =>
    seededShuffle(
      ex.options.map((_, i) => i),
      ex.id,
    ),
  );
  const [sel, setSel] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const correct = ex.options.flatMap((o, i) => (o.correct ? [i] : []));
  const ok = gradeChoices(sel, correct);
  const audio = ex.audio;
  const name = `opt-${ex.id}`;
  const { footer } = useChrome();

  const check = () => {
    setChecked(true);
    const wrongPicked = sel
      .filter((i) => !ex.options[i]!.correct)
      .map((i) => ex.options[i]!.explain);
    onDone({
      score: ok ? 1 : 0,
      verdict: ok ? 'correct' : 'wrong',
      answer: sel.map((i) => ex.options[i]!.text).join(' | '),
      expected: correct.map((i) => ex.options[i]!.text).join(' | '),
      explanation: [...wrongPicked, ...correct.map((i) => ex.options[i]!.explain)].join(' '),
    });
  };

  // Phím tắt ở màn hình bài tập: 1–9 chọn đáp án, Enter để kiểm tra.
  useEffect(() => {
    if (!footer || checked) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'TEXTAREA' || (tag === 'INPUT' && (e.target as HTMLInputElement).type === 'text'))
        return;
      const n = Number(e.key);
      if (n >= 1 && n <= order.length) {
        e.preventDefault();
        const i = order[n - 1]!;
        setSel((cur) =>
          multiple ? (cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i]) : [i],
        );
      } else if (e.key === 'Enter' && sel.length > 0 && tag !== 'BUTTON') {
        e.preventDefault();
        check();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div class={s.ex}>
      {audio && (
        <div class="row">
          <AudioButton
            text={audio.ru}
            voice={audio.voice}
            bucket={bucket}
            withText
            label="Nghe câu"
          />
          <AudioButton
            text={audio.ru}
            voice={audio.voice}
            bucket={bucket}
            rate={0.75}
            withText
            label="Nghe chậm"
          />
        </div>
      )}
      <fieldset class={s.options}>
        <legend class={s.legend}>
          <RuText text={ex.prompt} />
          {multiple && <span class="muted"> (chọn nhiều đáp án)</span>}
        </legend>
        {order.map((i, k) => {
          const o = ex.options[i]!;
          const picked = sel.includes(i);
          return (
            <label
              key={i}
              class={cls(
                s.option,
                checked && o.correct && s.optCorrect,
                checked && picked && !o.correct && s.optWrong,
              )}
            >
              <kbd class={s.key} aria-hidden="true">
                {k + 1}
              </kbd>
              <input
                class={s.optInput}
                type={multiple ? 'checkbox' : 'radio'}
                name={name}
                checked={picked}
                disabled={checked}
                onChange={() =>
                  setSel(multiple ? (picked ? sel.filter((x) => x !== i) : [...sel, i]) : [i])
                }
              />
              <span>
                <RuText text={o.text} plain={!checked} />
                {checked && (picked || o.correct) && <span class={s.optExplain}>{o.explain}</span>}
              </span>
            </label>
          );
        })}
      </fieldset>
      {!checked ? (
        <CheckButton disabled={sel.length === 0} onClick={check} />
      ) : (
        <Feedback verdict={ok ? 'correct' : 'wrong'} explain={ex.explain} />
      )}
    </div>
  );
}

type MinimalPair = Extract<Exercise, { type: 'minimal-pair' }>;

export function MinimalPairExercise({ ex, bucket, onDone }: ExProps<MinimalPair>) {
  const [pick, setPick] = useState<0 | 1 | null>(null);
  const target = ex.pair[ex.play];
  const choose = (i: 0 | 1) => {
    if (pick !== null) return;
    setPick(i);
    const ok = i === ex.play;
    onDone({
      score: ok ? 1 : 0,
      verdict: ok ? 'correct' : 'wrong',
      answer: ex.pair[i],
      expected: target,
      explanation: ex.explainPair,
    });
  };
  return (
    <div class={s.ex}>
      <div class="row">
        <AudioButton text={target} bucket={bucket} withText label="Nghe từ cần chọn" />
      </div>
      <div class="row" role="group" aria-label="Chọn từ bạn nghe thấy">
        {([0, 1] as const).map((i) => (
          <Button
            key={i}
            variant={pick === i ? 'primary' : 'secondary'}
            class={cls(
              pick !== null && i === ex.play && s.optCorrect,
              pick === i && i !== ex.play && s.optWrong,
            )}
            aria-pressed={pick === i}
            disabled={pick !== null}
            onClick={() => choose(i)}
            lang="ru"
          >
            {ex.pair[i]}
          </Button>
        ))}
      </div>
      {pick !== null && (
        <>
          <div class="row">
            {ex.pair.map((w) => (
              <AudioButton key={w} text={w} bucket={bucket} withText label={`Nghe ${w}`} />
            ))}
          </div>
          <Feedback
            verdict={pick === ex.play ? 'correct' : 'wrong'}
            explain={ex.explainPair}
            expected={target}
          />
        </>
      )}
    </div>
  );
}

type ReadingTf = Extract<Exercise, { type: 'reading-tf' }>;
const TF = ['true', 'false', 'ni'] as const;

export function ReadingTfExercise({ ex, bucket, onDone }: ExProps<ReadingTf>) {
  const [ans, setAns] = useState<(string | null)[]>(() => ex.statements.map(() => null));
  const [checked, setChecked] = useState(false);
  const [showTr, setShowTr] = useState(false);
  const right = ex.statements.map((st, i) => st.answer === ans[i]);
  const score = right.filter(Boolean).length / ex.statements.length;
  return (
    <div class={s.ex}>
      <div class="row">
        <AudioButton text={ex.text} bucket={bucket} withText />
        {ex.translation && (
          <Button small variant="ghost" aria-expanded={showTr} onClick={() => setShowTr(!showTr)}>
            {showTr ? t('common.hideTranslation') : t('common.showTranslation')}
          </Button>
        )}
      </div>
      <RuText as="p" class={s.sentence} text={ex.text} lang="ru" />
      {showTr && <p class={s.translation}>{ex.translation}</p>}
      {ex.statements.map((st, i) => (
        <fieldset key={i} class={cls(s.tfRow, checked && (right[i] ? s.optCorrect : s.optWrong))}>
          <legend class="visually-hidden">Nhận định {i + 1}</legend>
          <RuText text={`${i + 1}. ${st.text}`} />
          <div class={s.tfChoices}>
            {TF.map((v) => (
              <label key={v}>
                <input
                  type="radio"
                  name={`${ex.id}-${i}`}
                  checked={ans[i] === v}
                  disabled={checked}
                  onChange={() => setAns(ans.map((a, j) => (j === i ? v : a)))}
                />
                {t(`ex.${v}`)}
              </label>
            ))}
          </div>
          {checked && <RuText as="p" class={s.optExplain} text={st.explain} />}
        </fieldset>
      ))}
      {!checked ? (
        <CheckButton
          disabled={ans.some((a) => a === null)}
          onClick={() => {
            setChecked(true);
            onDone({
              score,
              verdict: verdictOf(score),
              answer: ans.join(','),
              expected: ex.statements.map((x) => x.answer).join(','),
              explanation: ex.statements
                .filter((_, i) => !right[i])
                .map((x) => x.explain)
                .join(' '),
            });
          }}
        />
      ) : (
        <Feedback
          verdict={verdictOf(score)}
          messages={[`Đúng ${right.filter(Boolean).length}/${ex.statements.length} nhận định.`]}
        />
      )}
    </div>
  );
}

type Aspect = Extract<Exercise, { type: 'aspect' }>;

export function AspectExercise({ ex, onDone }: ExProps<Aspect>) {
  const [ans, setAns] = useState<('ipf' | 'pf' | null)[]>(() => ex.gaps.map(() => null));
  const [checked, setChecked] = useState(false);
  const right = ex.gaps.map((g, i) => g.answer === ans[i]);
  const score = right.filter(Boolean).length / ex.gaps.length;
  const parts = ex.text.split(/(\[\[\d+\]\])/);
  return (
    <div class={s.ex}>
      <p class={s.sentence} lang="ru">
        {parts.map((p, i) => {
          const m = /^\[\[(\d+)\]\]$/.exec(p);
          if (!m) return <RuText key={i} text={p} />;
          const k = Number(m[1]);
          const a = ans[k];
          const g = ex.gaps[k]!;
          return (
            <span key={i} class={s.gapMark}>
              {a ? (a === 'ipf' ? g.ipf : g.pf) : `(${k + 1})`}
            </span>
          );
        })}
      </p>
      {ex.translation && <p class={s.translation}>{ex.translation}</p>}
      {ex.gaps.map((g, i) => (
        <fieldset key={i} class={s.tfRow}>
          <legend class={s.legend}>Chỗ trống {i + 1}</legend>
          <div class={s.tfChoices}>
            {(['ipf', 'pf'] as const).map((v) => (
              <label
                key={v}
                class={cls(
                  checked && g.answer === v && s.optCorrect,
                  checked && ans[i] === v && g.answer !== v && s.optWrong,
                )}
              >
                <input
                  type="radio"
                  name={`${ex.id}-${i}`}
                  checked={ans[i] === v}
                  disabled={checked}
                  onChange={() => setAns(ans.map((x, j) => (j === i ? v : x)))}
                />
                <span lang="ru">{v === 'ipf' ? g.ipf : g.pf}</span>
                <span class="muted">({v === 'ipf' ? 'chưa hoàn thành' : 'hoàn thành'})</span>
              </label>
            ))}
          </div>
          {checked && (
            <RuText
              as="p"
              class={s.optExplain}
              text={ans[i] === 'ipf' ? g.explainIpf : g.explainPf}
            />
          )}
        </fieldset>
      ))}
      {!checked ? (
        <CheckButton
          disabled={ans.some((a) => a === null)}
          onClick={() => {
            setChecked(true);
            onDone({
              score,
              verdict: verdictOf(score),
              answer: ans.join(','),
              expected: ex.gaps.map((g) => (g.answer === 'ipf' ? g.ipf : g.pf)).join(', '),
              explanation: ex.gaps
                .map((g) => (g.answer === 'ipf' ? g.explainIpf : g.explainPf))
                .join(' '),
            });
          }}
        />
      ) : (
        <Feedback verdict={verdictOf(score)} explain={ex.explain} />
      )}
    </div>
  );
}

/** Dùng chung để hiện chữ không dấu trọng âm khi chưa trả lời (bài đánh trọng âm). */
export const plainWord = stripStress;
