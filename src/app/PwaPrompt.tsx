/** Đăng ký service worker; báo khi đã sẵn sàng offline hoặc có phiên bản mới (người dùng tự bấm cập nhật). */
import { useEffect, useState } from 'preact/hooks';
import { Button } from '../components/ui';
import s from './Layout.module.css';

export function PwaPrompt() {
  const [need, setNeed] = useState(false);
  const [offline, setOffline] = useState(false);
  const [update, setUpdate] = useState<((reload?: boolean) => Promise<void>) | null>(null);

  useEffect(() => {
    if (import.meta.env.DEV || !('serviceWorker' in navigator)) return;
    void import('virtual:pwa-register').then(({ registerSW }) => {
      const fn = registerSW({
        onNeedRefresh: () => setNeed(true),
        onOfflineReady: () => setOffline(true),
      });
      setUpdate(() => fn);
    });
  }, []);

  if (!need && !offline) return null;
  return (
    <div class={s.toast} role="status">
      {need ? (
        <>
          <span>Đã có phiên bản mới của ứng dụng.</span>
          <Button variant="primary" small onClick={() => void update?.(true)}>
            Cập nhật
          </Button>
          <Button variant="ghost" small onClick={() => setNeed(false)}>
            Để sau
          </Button>
        </>
      ) : (
        <>
          <span>Ứng dụng đã sẵn sàng dùng offline.</span>
          <Button variant="ghost" small onClick={() => setOffline(false)}>
            Đóng
          </Button>
        </>
      )}
    </div>
  );
}
