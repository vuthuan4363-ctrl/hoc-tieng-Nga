/** Trạng thái và lựa chọn «Đếm ẩn danh» (dùng ở Cài đặt và trang Quyền riêng tư). */
import { useState } from 'preact/hooks';
import { href } from '../../app/router';
import { blockReason, currentEnv, getConsent, setConsent, type Consent } from '../../lib/analytics';
import { loadSiteConfig } from '../../lib/siteConfig';
import { useAsync } from '../../lib/useAsync';
import p from '../pages.module.css';

const REASON: Record<string, string> = {
  off: 'Bộ đếm chưa được bật trên bản web này: app không gửi gì đi.',
  russia: 'Bộ đếm luôn tắt khi múi giờ hoặc ngôn ngữ trình duyệt thuộc Nga: app không gửi gì đi.',
  dnt: 'Trình duyệt của bạn bật «Do Not Track» hoặc «Global Privacy Control», nên bộ đếm luôn tắt.',
  host: 'Bộ đếm luôn tắt ở bản web này: app không gửi gì đi.',
};

export function CounterStatus({ withLink = false }: { withLink?: boolean }) {
  const st = useAsync(loadSiteConfig, []);
  const [consent, setLocal] = useState<Consent | null>(getConsent);
  if (st.status !== 'ok') return null;
  const reason = blockReason(st.data, currentEnv());
  if (reason) return <p class={p.sub}>{REASON[reason]}</p>;
  const choose = (v: Consent) => {
    setLocal(v);
    void setConsent(v);
  };
  return (
    <fieldset class={p.field}>
      <legend>Cho phép đếm ẩn danh</legend>
      <div class={p.choiceRow}>
        {(
          [
            ['yes', 'Đồng ý'],
            ['no', 'Không'],
          ] as const
        ).map(([v, l]) => (
          <label key={v} class={p.choice}>
            <input
              type="radio"
              name="analytics-consent"
              checked={consent === v}
              onChange={() => choose(v)}
            />
            {l}
          </label>
        ))}
      </div>
      {withLink && (
        <p class={p.sub}>
          Chỉ đếm số lượt, không biết bạn là ai.{' '}
          <a href={href('/privacy')}>Xem những gì được đếm</a>.
        </p>
      )}
    </fieldset>
  );
}
