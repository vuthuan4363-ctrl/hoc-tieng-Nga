/**
 * Gốc của app: quyết định hiện màn hình mã mời hay app học.
 * - Chưa có mã (hoặc mã hết hạn) → chỉ hiện InviteGate. App (bài học, audio, service worker) chưa được gắn vào trang.
 * - Có mã → vào thẳng, kể cả offline. Trong nền, tải lại danh sách mã (mã cũ) hoặc hỏi máy chủ kích hoạt
 *   (mã ký số, DECISIONS mục 63) để biết mã có bị thu hồi hay chuyển sang máy khác chưa.
 * - Link mời `#/invite/<mã>`: điền sẵn mã, rồi xoá mã khỏi thanh địa chỉ.
 * - Sau mã mời: hỏi đồng ý đếm ẩn danh một lần, chỉ khi bộ đếm đã được cấu hình và không bị tắt (DECISIONS mục 60).
 */
import { useEffect, useState } from 'preact/hooks';
import { localAccess, recheckAccess } from '../lib/access/access';
import type { InviteStatus } from '../lib/access/invite';
import { blockReason, currentEnv, getConsent, initAnalytics } from '../lib/analytics';
import { cachedSiteConfig } from '../lib/siteConfig';
import { ConsentScreen } from '../features/access/ConsentScreen';
import { InviteGate } from '../features/access/InviteGate';
import { App } from './App';

type Locked = { reason?: Exclude<InviteStatus, 'ok'>; prefill?: string };

const INVITE_HASH = /^#\/invite\/([^/?#]+)/;

/** Đọc mã trong link mời và thay thanh địa chỉ bằng trang chủ (mã không nằm lại trong lịch sử trình duyệt). */
function takeInviteFromHash(): string | undefined {
  const m = INVITE_HASH.exec(location.hash);
  if (!m) return undefined;
  history.replaceState(null, '', `${location.pathname}${location.search}#/`);
  try {
    return decodeURIComponent(m[1]!);
  } catch {
    return m[1];
  }
}

function initial(): Locked | null {
  const prefill = takeInviteFromHash();
  const st = localAccess();
  if (st === 'ok') return null;
  return { reason: st === 'expired' ? 'expired' : undefined, prefill };
}

/** Sau khi qua mã mời: đã trả lời câu hỏi đếm ẩn danh thì vào app ngay; chưa thì đọc cấu hình rồi mới quyết định. */
function useConsentStep(open: boolean): ['app' | 'ask' | 'wait', () => void] {
  // Lần trước đã biết bộ đếm bị tắt (chưa cấu hình, Nga, DNT…) thì vào app ngay, không chờ đọc cấu hình.
  const [step, setStep] = useState<'app' | 'ask' | 'wait'>(() => {
    if (getConsent() !== null) return 'app';
    const c = cachedSiteConfig();
    return c && blockReason(c, currentEnv()) ? 'app' : 'wait';
  });
  useEffect(() => {
    if (!open) return;
    let alive = true;
    void initAnalytics().then((reason) => {
      if (alive && step === 'wait') setStep(reason || getConsent() !== null ? 'app' : 'ask');
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  return [step, () => setStep('app')];
}

export function Root() {
  const [locked, setLocked] = useState<Locked | null>(initial);
  const [step, consentDone] = useConsentStep(!locked);

  useEffect(() => {
    if (locked) return;
    let alive = true;
    const run = () =>
      void recheckAccess().then((reason) => {
        if (alive && reason) setLocked({ reason });
      });
    run();
    // Có mạng trở lại (sau một thời gian học offline): kiểm tra lại, vẫn giới hạn 6 giờ một lần.
    window.addEventListener('online', run);
    return () => {
      alive = false;
      window.removeEventListener('online', run);
    };
    // Chỉ kiểm tra một lần mỗi lần mở web (và sau khi vừa nhập mã thì không cần).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (locked)
    return (
      <InviteGate
        reason={locked.reason}
        prefill={locked.prefill}
        onUnlock={() => setLocked(null)}
      />
    );
  if (step === 'ask') return <ConsentScreen onDone={consentDone} />;
  if (step === 'wait') return null;
  return <App />;
}
