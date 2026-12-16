import { AudioButton } from '../../components/AudioButton';
import { RuText } from '../../components/RuText';
import { cls } from '../../components/ui';
import type { Verdict } from '../../lib/grading';
import { t } from '../../lib/i18n';
import s from './Exercise.module.css';

interface Props {
  verdict: Verdict;
  messages?: string[];
  explain?: string;
  /** Đáp án đúng để hiện (và nghe). */
  expected?: string;
  bucket?: string;
}

export function Feedback({ verdict, messages = [], explain, expected, bucket }: Props) {
  const title =
    verdict === 'correct' ? t('ex.correct') : verdict === 'almost' ? t('ex.almost') : t('ex.wrong');
  return (
    <div
      class={cls(
        s.feedback,
        verdict === 'correct' ? s.fbCorrect : verdict === 'almost' ? s.fbAlmost : s.fbWrong,
      )}
      role="status"
      aria-live="polite"
    >
      <p class={s.fbTitle}>{title}</p>
      {messages.length > 0 && (
        <ul class={s.fbList}>
          {messages.map((m) => (
            <RuText key={m} as="li" text={m} />
          ))}
        </ul>
      )}
      {expected && verdict !== 'correct' && (
        <p style={{ margin: 'var(--sp-2) 0 0' }} class="row">
          <span>{t('ex.answer')}:</span> <RuText text={expected} lang="ru" />
          {bucket && <AudioButton text={expected} bucket={bucket} small />}
        </p>
      )}
      {explain && <RuText as="p" text={explain} />}
    </div>
  );
}
