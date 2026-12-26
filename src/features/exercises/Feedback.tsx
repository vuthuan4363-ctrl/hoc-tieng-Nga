import { CircleAlert, CircleCheck, Lightbulb } from 'lucide-preact';
import { useEffect, useRef } from 'preact/hooks';
import { AudioButton } from '../../components/AudioButton';
import { RuText } from '../../components/RuText';
import { Button, cls } from '../../components/ui';
import type { Verdict } from '../../lib/grading';
import { t } from '../../lib/i18n';
import { ToFooter, useChrome } from './chrome';
import s from './Exercise.module.css';

interface Props {
  verdict: Verdict;
  messages?: string[];
  explain?: string;
  /** Đáp án đúng để hiện (và nghe). */
  expected?: string;
  bucket?: string;
  /** Luôn hiện tại chỗ (phản hồi cho từng chỗ trống), không đưa xuống chân màn hình. */
  inline?: boolean;
}

const ICON = { correct: CircleCheck, almost: Lightbulb, wrong: CircleAlert } as const;

/**
 * Phản hồi sau khi trả lời (DESIGN.md mục 4 «Thẻ phản hồi»). Ở màn hình bài tập toàn màn hình:
 * thẻ trượt lên từ đáy kèm nút «Tiếp tục» cùng màu. Không bao giờ chỉ báo «Sai!» —
 * luôn kèm đáp án đúng và giải thích.
 */
export function Feedback({ verdict, messages = [], explain, expected, bucket, inline }: Props) {
  const chrome = useChrome();
  const sheet = !inline && !!chrome.footer;
  const cont = useRef<HTMLButtonElement>(null);
  const hidden = !!chrome.deferred;
  useEffect(() => {
    if (sheet && !hidden) cont.current?.focus();
  }, [sheet, hidden]);
  // «Thi như thật»: chưa cho biết đúng sai cho tới khi nộp phần.
  if (hidden) return null;
  const title =
    verdict === 'correct' ? t('ex.correct') : verdict === 'almost' ? t('ex.almost') : t('ex.wrong');
  const Icon = ICON[verdict];
  const tone = verdict === 'correct' ? s.fbCorrect : verdict === 'almost' ? s.fbAlmost : s.fbWrong;
  const box = (
    <div class={cls(s.feedback, tone, sheet && s.sheet)} role="status" aria-live="polite">
      <p class={s.fbTitle}>
        <Icon size={22} aria-hidden="true" />
        {title}
      </p>
      {messages.length > 0 && (
        <ul class={s.fbList}>
          {messages.map((m) => (
            <RuText key={m} as="li" text={m} />
          ))}
        </ul>
      )}
      {expected && verdict !== 'correct' && (
        <p class={cls('row', s.fbAnswer)}>
          <span>{t('ex.answer')}:</span> <RuText text={expected} lang="ru" class={s.fbExpected} />
          {bucket && <AudioButton text={expected} bucket={bucket} small />}
        </p>
      )}
      {explain && <RuText as="p" class={s.fbExplain} text={explain} />}
      {sheet && chrome.onContinue && (
        <Button
          btnRef={cont}
          variant={verdict === 'correct' ? 'ok' : verdict === 'almost' ? 'primary' : 'bad'}
          big
          block
          onClick={chrome.onContinue}
          data-hotkey="enter"
        >
          {chrome.continueLabel ?? t('common.continue')}
        </Button>
      )}
    </div>
  );
  return sheet ? <ToFooter>{box}</ToFooter> : box;
}
