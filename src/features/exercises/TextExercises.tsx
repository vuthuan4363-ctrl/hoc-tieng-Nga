/** Bài tập gõ chữ: điền chỗ trống, chia đúng dạng, chính tả, dịch, biến đổi câu, sửa lỗi, viết. */
import { explainGap } from '../../lib/explain';
import { useState } from 'preact/hooks';
import type { Exercise, Gap } from '../../../content/schema';
import { AudioButton } from '../../components/AudioButton';
import { RuInput } from '../../components/RuInput';
import { RuText } from '../../components/RuText';
import { cls } from '../../components/ui';
import { gradeText, type TextGrade } from '../../lib/grading';
import { t } from '../../lib/i18n';
import { normalizeAnswer } from '../../lib/normalize';
import { CheckButton } from './chrome';
import { Feedback } from './Feedback';
import { useTapAudio } from './tapAudio';
import { verdictOf, type ExProps } from './shared';
import s from './Exercise.module.css';

type GapEx = Extract<Exercise, { type: 'gap' | 'inflect' }>;

function fill(text: string, values: (string | null)[]): string {
  return text.replace(/\[\[(\d+)\]\]/g, (_, i: string) => values[Number(i)] ?? '___');
}

export function GapExercise({ ex, bucket, onDone }: ExProps<GapEx>) {
  const [vals, setVals] = useState<string[]>(() => ex.gaps.map(() => ''));
  const [grades, setGrades] = useState<TextGrade[] | null>(null);
  const parts = ex.text.split(/(\[\[\d+\]\])/);
  const set = (i: number, v: string) => setVals(vals.map((x, j) => (j === i ? v : x)));

  const check = () => {
    const g = ex.gaps.map((gap: Gap, i) => {
      const r = gradeText(vals[i] ?? '', gap.answers, { traps: gap.traps });
      // Câu trả lời không thuộc «bẫy» soạn sẵn: nhắc lại dạng cần chia / gợi ý.
      const more = !r.correct && !r.feedback.some((f) => f.kind === 'trap') && explainGap(gap);
      return more
        ? { ...r, feedback: [...r.feedback, { kind: 'other' as const, message: more }] }
        : r;
    });
    setGrades(g);
    const score = g.filter((x) => x.correct).length / g.length;
    onDone({
      score,
      verdict: g.every((x) => x.verdict === 'correct') ? 'correct' : verdictOf(score),
      answer: vals.join(' | '),
      expected: ex.gaps.map((x) => x.answers[0]).join(' | '),
      explanation: g.flatMap((x) => x.feedback.map((f) => f.message)).join(' '),
    });
  };

  const allCorrect = grades?.every((g) => g.correct) ?? false;
  const score = grades ? grades.filter((g) => g.correct).length / grades.length : 0;

  return (
    <div class={s.ex}>
      <p class={s.sentence} lang="ru">
        {parts.map((p, i) => {
          const m = /^\[\[(\d+)\]\]$/.exec(p);
          if (!m) return <RuText key={i} text={p} plain={!grades} />;
          const k = Number(m[1]);
          return (
            <span key={i} class={s.gapMark} aria-label={`chỗ trống ${k + 1}`}>
              {grades ? vals[k] || '—' : `(${k + 1})`}
            </span>
          );
        })}
      </p>
      {ex.translation && <p class={s.translation}>{ex.translation}</p>}
      {ex.gaps.map((gap, i) => {
        const label =
          ex.type === 'inflect'
            ? `Chỗ trống ${i + 1}: «${gap.base}» → ${gap.form}`
            : `Chỗ trống ${i + 1}${gap.hint ? ` (gợi ý: ${gap.hint})` : ''}`;
        return (
          <div key={i} class={s.gapField}>
            {gap.options ? (
              <>
                <label for={`${ex.id}-g${i}`}>{label}</label>
                <select
                  id={`${ex.id}-g${i}`}
                  class={s.select}
                  lang="ru"
                  value={vals[i]}
                  disabled={!!grades}
                  onChange={(e) => set(i, e.currentTarget.value)}
                >
                  <option value="">{t('ex.selectPlaceholder')}</option>
                  {gap.options.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              </>
            ) : (
              <RuInput
                label={label}
                value={vals[i] ?? ''}
                onInput={(v) => set(i, v)}
                disabled={!!grades}
                onEnter={vals.every((v) => v.trim()) ? check : undefined}
                invalid={grades ? !grades[i]!.correct : false}
              />
            )}
            {grades && grades.length > 1 && (
              <Feedback
                inline
                verdict={grades[i]!.verdict}
                messages={grades[i]!.feedback.map((f) => f.message)}
                expected={gap.answers[0]}
              />
            )}
          </div>
        );
      })}
      {!grades ? (
        <CheckButton disabled={vals.some((v) => !v.trim())} onClick={check} />
      ) : (
        <>
          {grades.length === 1 ? (
            <Feedback
              verdict={grades[0]!.verdict}
              messages={grades[0]!.feedback.map((f) => f.message)}
              expected={ex.gaps[0]!.answers[0]}
              explain={ex.explain}
            />
          ) : (
            <Feedback verdict={allCorrect ? 'correct' : verdictOf(score)} explain={ex.explain} />
          )}
          <div class="row">
            <AudioButton
              text={fill(
                ex.text,
                ex.gaps.map((g) => g.answers[0]!),
              )}
              bucket={bucket}
              withText
              label="Nghe câu đúng"
            />
          </div>
        </>
      )}
    </div>
  );
}

type FreeText = Extract<Exercise, { type: 'dictation' | 'translate' | 'transform' }>;

export function FreeTextExercise({ ex, bucket, onDone }: ExProps<FreeText>) {
  const [val, setVal] = useState('');
  const [grade, setGrade] = useState<TextGrade | null>(null);
  const traps = ex.type === 'dictation' ? [] : ex.traps;
  const check = () => {
    const g = gradeText(val, ex.answers, { traps, typoTolerance: true });
    setGrade(g);
    onDone({
      score: g.correct ? 1 : 0,
      verdict: g.verdict,
      answer: val,
      expected: g.expected,
      explanation: [...g.feedback.map((f) => f.message), ex.explain ?? ''].join(' ').trim(),
    });
  };
  return (
    <div class={s.ex}>
      {ex.type === 'dictation' && (
        <div class="row">
          <AudioButton
            text={ex.audio.ru}
            voice={ex.audio.voice}
            bucket={bucket}
            withText
            label="Nghe câu"
            replayHotkey
          />
          <AudioButton
            text={ex.audio.ru}
            voice={ex.audio.voice}
            bucket={bucket}
            rate={0.7}
            withText
            label="Nghe chậm"
          />
        </div>
      )}
      {ex.type === 'translate' && <p class={s.prompt}>«{ex.prompt}»</p>}
      {ex.type === 'transform' && (
        <>
          <RuText as="p" class={s.sentence} text={ex.source} lang="ru" />
          <p class={s.prompt}>{ex.task}</p>
        </>
      )}
      <RuInput
        label={ex.type === 'dictation' ? 'Câu bạn nghe được' : 'Câu trả lời bằng tiếng Nga'}
        value={val}
        onInput={setVal}
        disabled={!!grade}
        onEnter={val.trim() ? check : undefined}
        invalid={grade ? !grade.correct : false}
      />
      {!grade ? (
        <CheckButton disabled={!val.trim()} onClick={check} />
      ) : (
        <Feedback
          verdict={grade.verdict}
          messages={grade.feedback.map((f) => f.message)}
          expected={grade.expected}
          bucket={bucket}
          explain={ex.explain}
        />
      )}
      {grade?.verdict === 'correct' && (
        <div class="row">
          <AudioButton text={ex.answers[0]!} bucket={bucket} withText label="Nghe câu đúng" />
        </div>
      )}
    </div>
  );
}

type FixError = Extract<Exercise, { type: 'fix-error' }>;

export function FixErrorExercise({ ex, onDone }: ExProps<FixError>) {
  const tap = useTapAudio(ex);
  const tokens = ex.sentence.split(/\s+/);
  const [picked, setPicked] = useState<number | null>(null);
  const [val, setVal] = useState('');
  const [result, setResult] = useState<{ found: boolean; grade: TextGrade | null } | null>(null);
  const check = () => {
    const found = picked === ex.errorIndex;
    const grade = found ? gradeText(val, ex.corrections) : null;
    const score = found ? (grade!.correct ? 1 : 0.5) : 0;
    setResult({ found, grade });
    const fixed = tokens
      .map((tk, i) =>
        i === ex.errorIndex ? tk.replace(/[^\s.,!?;:—«»]+/u, ex.corrections[0]!) : tk,
      )
      .join(' ');
    onDone({
      score,
      verdict: verdictOf(score),
      answer: `${picked === null ? '' : tokens[picked]} → ${val}`,
      expected: fixed,
      explanation: ex.explain ?? '',
    });
  };
  const fixedSentence = tokens
    .map((tk, i) => (i === ex.errorIndex ? tk.replace(/[^\s.,!?;:—«»]+/u, ex.corrections[0]!) : tk))
    .join(' ');
  const score = result ? (result.found ? (result.grade?.correct ? 1 : 0.5) : 0) : 0;
  return (
    <div class={s.ex}>
      <div role="group" aria-label={t('ex.tapWrongWord')} class="row" lang="ru">
        {tokens.map((tk, i) => (
          <button
            key={i}
            type="button"
            class={cls(
              s.tokenBtn,
              result && i === ex.errorIndex && s.optCorrect,
              result && picked === i && i !== ex.errorIndex && s.optWrong,
            )}
            aria-pressed={picked === i}
            disabled={!!result}
            onClick={() => {
              setPicked(i);
              tap?.(tk);
            }}
          >
            {tk}
          </button>
        ))}
      </div>
      <p class={s.translation}>{ex.translation}</p>
      {picked !== null && (
        <RuInput
          label={`${t('ex.correction')} «${tokens[picked]}» →`}
          value={val}
          onInput={setVal}
          disabled={!!result}
          onEnter={val.trim() ? check : undefined}
        />
      )}
      {!result ? (
        <CheckButton disabled={picked === null || !val.trim()} onClick={check} />
      ) : (
        <Feedback
          verdict={verdictOf(score)}
          messages={[
            result.found ? 'Bạn đã tìm đúng từ sai.' : `Từ sai là «${tokens[ex.errorIndex]}».`,
            ...(result.grade ? result.grade.feedback.map((f) => f.message) : []),
          ]}
          expected={fixedSentence}
          explain={ex.explain}
        />
      )}
    </div>
  );
}

type Writing = Extract<Exercise, { type: 'writing' }>;

export function WritingExercise({ ex, onDone }: ExProps<Writing>) {
  const [val, setVal] = useState('');
  const [phase, setPhase] = useState<'write' | 'assess' | 'done'>('write');
  const [checks, setChecks] = useState<boolean[]>(() => ex.criteria.map(() => false));
  const words = normalizeAnswer(val).split(' ').filter(Boolean).length;
  const enough = !ex.minWords || words >= ex.minWords;
  return (
    <div class={s.ex}>
      <RuText as="p" class={s.prompt} text={ex.prompt} />
      <RuInput
        label="Bài viết của bạn"
        value={val}
        onInput={setVal}
        multiline
        disabled={phase !== 'write'}
      />
      <p class="muted" aria-live="polite">
        {t('ex.wordsCount', { n: words })}
        {ex.minWords ? ` / tối thiểu ${ex.minWords}` : ''}
      </p>
      {phase === 'write' && (
        <CheckButton
          disabled={!enough}
          onClick={() => setPhase('assess')}
          label={t('ex.selfCheck')}
        />
      )}
      {phase !== 'write' && (
        <>
          <div>
            <h4>{t('ex.showSample')}</h4>
            <RuText as="p" text={ex.sample} lang="ru" />
            <p class={s.translation}>{ex.sampleTranslation}</p>
          </div>
          <fieldset class={s.options}>
            <legend class={s.legend}>Đánh dấu những tiêu chí bài của bạn đã đạt</legend>
            <ul class={s.criteria}>
              {ex.criteria.map((c, i) => (
                <li key={c}>
                  <label>
                    <input
                      type="checkbox"
                      checked={checks[i]}
                      disabled={phase === 'done'}
                      onChange={() => setChecks(checks.map((x, j) => (j === i ? !x : x)))}
                    />
                    <RuText text={c} />
                  </label>
                </li>
              ))}
            </ul>
          </fieldset>
          {phase === 'assess' && (
            <CheckButton
              label="Lưu kết quả tự chấm"
              onClick={() => {
                setPhase('done');
                const score = checks.filter(Boolean).length / ex.criteria.length;
                onDone({
                  score,
                  verdict: verdictOf(score),
                  answer: val,
                  expected: ex.sample,
                  explanation: 'Bài viết tự chấm theo tiêu chí.',
                });
              }}
            />
          )}
          {phase === 'done' && (
            <Feedback
              verdict={verdictOf(checks.filter(Boolean).length / ex.criteria.length)}
              messages={[
                `Bạn đạt ${checks.filter(Boolean).length}/${ex.criteria.length} tiêu chí.`,
              ]}
            />
          )}
        </>
      )}
    </div>
  );
}
