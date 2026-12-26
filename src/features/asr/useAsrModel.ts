import { useEffect, useState } from 'preact/hooks';
import { asrReady, asrSupported } from '../../lib/asr/model';

export type ModelState = 'checking' | 'unsupported' | 'none' | 'ready';

/** Trạng thái mô hình chấm phát âm trên máy này; gọi refresh() sau khi tải hoặc xoá. */
export function useAsrModel(): [ModelState, () => void] {
  const [st, setSt] = useState<ModelState>('checking');
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let alive = true;
    if (!asrSupported()) {
      setSt('unsupported');
      return;
    }
    asrReady()
      .then((ok) => alive && setSt(ok ? 'ready' : 'none'))
      .catch(() => alive && setSt('none'));
    return () => {
      alive = false;
    };
  }, [tick]);
  return [st, () => setTick((t) => t + 1)];
}
