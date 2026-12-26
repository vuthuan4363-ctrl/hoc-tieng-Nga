/** Form góp ý ngắn (trang Thêm, cuối mỗi Unit): mở ứng dụng email hoặc trang tạo Issue GitHub với nội dung điền sẵn. */
import { useState } from 'preact/hooks';
import { Button, LinkButton } from '../../components/ui';
import { loadSiteConfig } from '../../lib/siteConfig';
import { useAsync } from '../../lib/useAsync';
import p from '../pages.module.css';
import {
  FEEDBACK_KINDS,
  FEEDBACK_MAX,
  githubIssueUrl,
  mailtoUrl,
  type FeedbackDraft,
  type FeedbackKind,
} from './feedback';
import s from './Feedback.module.css';

export function Feedback({
  unitId,
  where,
  collapsed = false,
}: {
  unitId?: string;
  where: string;
  /** Ẩn form sau nút «Góp ý về bài này» (cuối Unit). */
  collapsed?: boolean;
}) {
  const st = useAsync(loadSiteConfig, []);
  const [open, setOpen] = useState(!collapsed);
  const [kind, setKind] = useState<FeedbackKind>('content');
  const [text, setText] = useState('');
  const [empty, setEmpty] = useState(false);
  if (st.status !== 'ok') return null;
  const { feedbackEmail, githubRepo } = st.data;
  if (!feedbackEmail && !githubRepo) return null;
  const id = `fb-${unitId ?? 'app'}`;
  if (!open)
    return (
      <div>
        <Button onClick={() => setOpen(true)} aria-expanded={false} aria-controls={id}>
          Góp ý về bài này
        </Button>
      </div>
    );
  const draft: FeedbackDraft = { kind, text, unitId, where, version: __APP_VERSION__ };
  const guard = (e: Event) => {
    if (text.trim()) return;
    e.preventDefault();
    setEmpty(true);
  };
  return (
    <section class={s.form} id={id} aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`}>Góp ý</h2>
      <p class={p.sub}>
        Báo lỗi hoặc đề xuất cho người soạn bài. Góp ý tự kèm
        {unitId ? ` mã Unit (${unitId}) và` : ''} phiên bản app, không kèm dữ liệu cá nhân hay tiến
        độ của bạn.
      </p>
      <fieldset class={p.field}>
        <legend>Loại góp ý</legend>
        <div class={p.choiceRow}>
          {FEEDBACK_KINDS.map(([v, l]) => (
            <label key={v} class={p.choice}>
              <input
                type="radio"
                name={`${id}-kind`}
                checked={kind === v}
                onChange={() => setKind(v)}
              />
              {l}
            </label>
          ))}
        </div>
      </fieldset>
      <label class={p.fieldLabel} for={`${id}-text`}>
        Nội dung góp ý
      </label>
      <textarea
        id={`${id}-text`}
        class={s.text}
        maxLength={FEEDBACK_MAX}
        value={text}
        aria-describedby={`${id}-count${empty ? ` ${id}-err` : ''}`}
        aria-invalid={empty || undefined}
        placeholder="Ví dụ: câu 12 phần Luyện tập, đáp án «…» cũng đúng."
        onInput={(e) => {
          setText((e.target as HTMLTextAreaElement).value);
          setEmpty(false);
        }}
      />
      <span class={s.count} id={`${id}-count`}>
        {text.length}/{FEEDBACK_MAX} ký tự
      </span>
      {empty && (
        <p class={s.error} id={`${id}-err`} role="alert">
          Bạn viết vài dòng góp ý trước nhé.
        </p>
      )}
      <div class={s.actions}>
        {feedbackEmail && (
          <LinkButton variant="primary" href={mailtoUrl(feedbackEmail, draft)} onClick={guard}>
            Gửi qua email
          </LinkButton>
        )}
        {githubRepo && (
          <LinkButton
            variant={feedbackEmail ? 'secondary' : 'primary'}
            href={githubIssueUrl(githubRepo, draft)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={guard}
          >
            Gửi qua GitHub
          </LinkButton>
        )}
      </div>
      <p class={p.sub}>
        {feedbackEmail && 'Email mở trong ứng dụng thư của bạn và gửi từ địa chỉ của bạn. '}
        {githubRepo &&
          'GitHub cần tài khoản GitHub; góp ý ở đó là công khai. Bạn kiểm tra lại nội dung trước khi bấm gửi.'}
      </p>
    </section>
  );
}
