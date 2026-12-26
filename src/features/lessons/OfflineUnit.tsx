/**
 * Học offline theo Unit: mở Unit thì tải nền audio của riêng Unit đó (không tải cả cấp),
 * trừ khi người dùng bật «tiết kiệm dữ liệu» hoặc đang offline — khi đó hiện nút tải thủ công.
 * Việc tải nền chỉ bắt đầu sau khi trang đã tải xong và trình duyệt rảnh, để không giành mạng với
 * nội dung bài đang hiện (trên mạng chậm, tải hàng chục file audio cùng lúc làm trang hiện chậm hẳn).
 */
import { CheckCircle2, Download } from 'lucide-preact';
import { useEffect, useState } from 'preact/hooks';
import type { Level } from '../../../content/schema';
import { Button } from '../../components/ui';
import { downloadUnit, isUnitCached, saveDataOn, unitFiles } from '../../lib/data';
import p from '../pages.module.css';

type State = 'checking' | 'idle' | 'busy' | 'done' | 'error';

/** Chờ trang tải xong rồi chờ lúc trình duyệt rảnh (tối đa 3 giây). */
function afterPageSettles(): Promise<void> {
  return new Promise((resolve) => {
    const idle = () => {
      const w = window as Window & {
        requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number;
      };
      if (w.requestIdleCallback) w.requestIdleCallback(() => resolve(), { timeout: 3000 });
      else window.setTimeout(resolve, 500);
    };
    if (document.readyState === 'complete') idle();
    else window.addEventListener('load', idle, { once: true });
  });
}

function mb(bytes: number): string {
  return `${(bytes / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 1, minimumFractionDigits: 1 })} MB`;
}

export function OfflineUnit({ level, group }: { level: Level; group: string }) {
  const [state, setState] = useState<State>('checking');
  const [bytes, setBytes] = useState(0);

  const run = async () => {
    setState('busy');
    try {
      await downloadUnit(level, group);
      setState('done');
    } catch {
      setState('error');
    }
  };

  useEffect(() => {
    let alive = true;
    void (async () => {
      try {
        const [cached, info] = await Promise.all([
          isUnitCached(level, group),
          unitFiles(level, group),
        ]);
        if (!alive) return;
        setBytes(info.bytes);
        if (cached) return setState('done');
        if (saveDataOn() || !navigator.onLine) return setState('idle');
        await afterPageSettles();
        if (!alive) return;
        await run();
      } catch {
        if (alive) setState('idle');
      }
    })();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ chạy lại khi đổi Unit
  }, [level, group]);

  if (state === 'checking') return null;
  return (
    <p class={`row ${p.sub}`} aria-live="polite">
      {state === 'done' && (
        <>
          <CheckCircle2 size={16} aria-hidden="true" /> Bài này đã lưu để học offline ({mb(bytes)}).
        </>
      )}
      {state === 'busy' && <>Đang lưu audio của bài này để học offline ({mb(bytes)})…</>}
      {(state === 'idle' || state === 'error') && (
        <>
          <Button small onClick={() => void run()}>
            <Download size={16} aria-hidden="true" /> Tải bài này để học offline ({mb(bytes)})
          </Button>
          {state === 'error' && (
            <span role="alert">Tải chưa xong. Kiểm tra kết nối rồi thử lại.</span>
          )}
        </>
      )}
    </p>
  );
}
