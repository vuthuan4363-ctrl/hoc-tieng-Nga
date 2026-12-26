/** Mục «Chấm phát âm (thử nghiệm)» trong Cài đặt: tải, bật / tắt, xoá mô hình. */
import { useRef, useState } from 'preact/hooks';
import { Button, Card, ProgressBar } from '../../components/ui';
import { stopAsr } from '../../lib/asr/engine';
import { ASR_TOTAL_BYTES, downloadAsr, mb, removeAsr } from '../../lib/asr/model';
import { updateSettings, useSettings } from '../../lib/store';
import p from '../pages.module.css';
import s from './Asr.module.css';
import { useAsrModel } from './useAsrModel';

export function AsrSettings() {
  const settings = useSettings();
  const [model, refresh] = useAsrModel();
  const [progress, setProgress] = useState<number | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const abort = useRef<AbortController | null>(null);

  const download = async () => {
    setErr(null);
    const ac = new AbortController();
    abort.current = ac;
    setProgress(0);
    try {
      await downloadAsr((loaded, total) => setProgress(loaded / total), ac.signal);
      await updateSettings({ asr: true });
      refresh();
    } catch (e) {
      if (!ac.signal.aborted)
        setErr(
          `Chưa tải xong mô hình: ${e instanceof Error ? e.message : String(e)} Phần đã tải được giữ lại, bấm «Tải tiếp» để tải nốt.`,
        );
    } finally {
      abort.current = null;
      setProgress(null);
    }
  };

  const remove = async () => {
    stopAsr();
    await removeAsr();
    await updateSettings({ asr: false });
    refresh();
  };

  const size = mb(ASR_TOTAL_BYTES);
  return (
    <Card>
      <section aria-labelledby="asr-h">
        <h2 id="asr-h" class={s.title}>
          Chấm phát âm <span class={s.badge}>Thử nghiệm</span>
        </h2>
        <p>
          Sau khi bạn ghi âm ở phần Nói, máy nghe lại ngay trên điện thoại hoặc máy tính của bạn và
          gợi ý từ nào nghe chưa rõ. Âm thanh không được gửi đi đâu. Đây chỉ là gợi ý, không chấm
          điểm và không tính vào điểm qua Unit; máy có thể nghe nhầm, nhất là với giọng chưa quen.
        </p>
        {model === 'checking' && <p class={p.sub}>Đang kiểm tra…</p>}
        {model === 'unsupported' && (
          <p class={p.sub}>
            Trình duyệt này chưa hỗ trợ tính năng này (cần WebAssembly và bộ nhớ đệm).
          </p>
        )}
        {model === 'none' && progress === null && (
          <div class={s.row}>
            <Button variant="primary" onClick={() => void download()}>
              {err ? 'Tải tiếp' : `Bật và tải mô hình (≈ ${size})`}
            </Button>
            <span class={p.sub}>Tải một lần, sau đó dùng được cả khi không có mạng.</span>
          </div>
        )}
        {progress !== null && (
          <div class="stack" style={{ gap: 'var(--sp-2)' }}>
            <ProgressBar value={progress} label="Tiến độ tải mô hình chấm phát âm" thick />
            <div class={s.row}>
              <span class={p.sub} aria-live="polite">
                Đang tải… {Math.round(progress * 100)}% của {size}
              </span>
              <Button small onClick={() => abort.current?.abort()}>
                Huỷ
              </Button>
            </div>
          </div>
        )}
        {err && <p role="alert">{err}</p>}
        {model === 'ready' && (
          <div class="stack" style={{ gap: 'var(--sp-2)' }}>
            <div class={p.field}>
              <label class={p.choice}>
                <input
                  type="checkbox"
                  checked={settings.asr}
                  onChange={(e) =>
                    void updateSettings({ asr: (e.target as HTMLInputElement).checked })
                  }
                />
                Hiện gợi ý phát âm sau khi ghi âm
              </label>
              <span class={p.sub}>Đã tải mô hình ({size}) trên máy này.</span>
            </div>
            <div>
              <Button small variant="danger" onClick={() => void remove()}>
                Xoá mô hình ({size})
              </Button>
            </div>
          </div>
        )}
      </section>
    </Card>
  );
}
