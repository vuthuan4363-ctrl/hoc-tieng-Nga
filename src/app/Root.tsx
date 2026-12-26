/**
 * Gốc của app: quyết định hiện màn hình mã mời hay app học.
 * - Chưa có mã (hoặc mã hết hạn) → chỉ hiện InviteGate. App (bài học, audio, service worker) chưa được gắn vào trang.
 * - Có mã → vào thẳng, kể cả offline. Trong nền, tải lại danh sách mã để biết mã có bị thu hồi chưa.
 * - Link mời `#/invite/<mã>`: điền sẵn mã, rồi xoá mã khỏi thanh địa chỉ.
 */
import { useEffect, useState } from 'preact/hooks';
import { localAccess, recheckAccess } from '../lib/access/access';
import type { InviteStatus } from '../lib/access/invite';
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

export function Root() {
  const [locked, setLocked] = useState<Locked | null>(initial);

  useEffect(() => {
    if (locked) return;
    let alive = true;
    void recheckAccess().then((reason) => {
      if (alive && reason) setLocked({ reason });
    });
    return () => {
      alive = false;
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
  return <App />;
}
