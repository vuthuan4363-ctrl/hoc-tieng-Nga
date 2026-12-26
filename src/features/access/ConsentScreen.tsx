/**
 * Hỏi đồng ý đếm ẩn danh: hiện một lần, ngay sau màn hình mã mời, chỉ khi bộ đếm đã được cấu hình và không bị tắt
 * (Nga, Do Not Track…). Không đồng ý thì app chạy đầy đủ như bình thường. Đổi lại được trong Cài đặt.
 */
import { useEffect, useRef } from 'preact/hooks';
import { setConsent, type Consent } from '../../lib/analytics';
import { COUNTED, NEVER_SENT } from './privacyLists';
import s from './Access.module.css';

export function ConsentScreen({ onDone }: { onDone: () => void }) {
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    document.title = 'Đếm ẩn danh · Học tiếng Nga';
    head.current?.focus();
  }, []);
  const choose = (v: Consent) => void setConsent(v).then(onDone);
  return (
    <main class={s.wrap} id="main">
      <section class={s.card} aria-labelledby="consent-h">
        <span class={s.mark} aria-hidden="true">
          Я
        </span>
        <h1 class={s.title} id="consent-h" ref={head} tabIndex={-1}>
          Cho phép đếm ẩn danh?
        </h1>
        <p class={s.lead}>
          Để biết bài nào khó, câu nào hay sai và sửa cho tốt hơn, app có thể đếm ẩn danh: chỉ là số
          lượt, không biết bạn là ai. Không cookie, không gửi nội dung bạn gõ hay giọng nói.
        </p>
        <details class={s.details}>
          <summary>Xem những gì được đếm</summary>
          <ul class={s.list}>
            {COUNTED.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <p class={s.lead}>Không bao giờ gửi:</p>
          <ul class={s.list}>
            {NEVER_SENT.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </details>
        <div class={s.buttons}>
          <button type="button" class={s.secondary} onClick={() => choose('no')}>
            Không
          </button>
          <button type="button" class={s.primary} onClick={() => choose('yes')}>
            Đồng ý
          </button>
        </div>
        <p class={s.lead}>Bạn đổi lại được bất cứ lúc nào trong Cài đặt.</p>
      </section>
    </main>
  );
}
