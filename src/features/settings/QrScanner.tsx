/**
 * Quét mã QR chuyển máy ngay trong app (tải riêng, chỉ khi người dùng bấm «Quét»).
 * Dùng BarcodeDetector của trình duyệt nếu có; không có thì giải mã bằng jsQR (Apache-2.0) chạy tại chỗ.
 * Hình ảnh camera chỉ xử lý trong trình duyệt, không lưu, không gửi đi đâu.
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import { Button, ProgressBar } from '../../components/ui';
import { addScan, EMPTY_CHUNKS, missingParts, type ChunkState } from '../../lib/storage/qrchunks';
import p from '../pages.module.css';

interface DetectedBarcode {
  rawValue: string;
}
interface BarcodeDetectorLike {
  detect(source: CanvasImageSource): Promise<DetectedBarcode[]>;
}
interface BarcodeDetectorCtor {
  new (opts: { formats: string[] }): BarcodeDetectorLike;
  getSupportedFormats(): Promise<string[]>;
}

type Decoder = (video: HTMLVideoElement) => Promise<string[]>;

async function makeDecoder(): Promise<Decoder> {
  const BD = (window as unknown as { BarcodeDetector?: BarcodeDetectorCtor }).BarcodeDetector;
  if (BD) {
    try {
      if ((await BD.getSupportedFormats()).includes('qr_code')) {
        const det = new BD({ formats: ['qr_code'] });
        return async (v) => (await det.detect(v)).map((b) => b.rawValue);
      }
    } catch {
      /* dùng jsQR */
    }
  }
  const jsQR = (await import('jsqr')).default;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  return async (v) => {
    if (!ctx || !v.videoWidth) return [];
    const scale = Math.min(1, 800 / v.videoWidth);
    canvas.width = Math.round(v.videoWidth * scale);
    canvas.height = Math.round(v.videoHeight * scale);
    ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
    const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const r = jsQR(img.data, img.width, img.height, { inversionAttempts: 'dontInvert' });
    return r ? [r.data] : [];
  };
}

export function QrScanner({
  onCode,
  onClose,
}: {
  onCode: (code: string) => void;
  onClose: () => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [chunks, setChunks] = useState<ChunkState>(EMPTY_CHUNKS);
  const stRef = useRef<ChunkState>(EMPTY_CHUNKS);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let timer: number | undefined;
    let stopped = false;
    void (async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError('Trình duyệt này không mở được camera. Hãy dùng mã chữ hoặc file sao lưu.');
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        });
      } catch (e) {
        setError(
          e instanceof DOMException && e.name === 'NotAllowedError'
            ? 'Bạn chưa cho phép dùng camera. Cho phép trong cài đặt trình duyệt, hoặc dùng mã chữ.'
            : 'Không mở được camera. Hãy dùng mã chữ hoặc file sao lưu.',
        );
        return;
      }
      if (stopped) return stream.getTracks().forEach((t) => t.stop());
      const v = video.current!;
      v.srcObject = stream;
      await v.play().catch(() => undefined);
      const decode = await makeDecoder();
      const tick = async () => {
        if (stopped) return;
        try {
          for (const text of await decode(v)) {
            const r = addScan(stRef.current, text);
            if (r.kind === 'complete') {
              stopped = true;
              onCode(r.code);
              return;
            }
            stRef.current = r.state;
            setChunks(r.state);
            setNote(r.kind === 'ignored' ? r.reason : null);
          }
        } catch {
          /* khung hình lỗi: bỏ qua */
        }
        timer = window.setTimeout(() => void tick(), 200);
      };
      void tick();
    })();
    return () => {
      stopped = true;
      window.clearTimeout(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mở camera một lần
  }, []);

  const got = Object.keys(chunks.parts).length;
  const missing = missingParts(chunks);
  return (
    <div class="stack" aria-live="polite">
      {error ? (
        <p role="alert">{error}</p>
      ) : (
        <>
          <video
            ref={video}
            class={p.scanVideo}
            muted
            playsInline
            aria-label="Hình camera để quét mã QR"
          />
          <p class={p.sub}>
            Hướng camera vào mã QR trên máy kia. Hình ảnh chỉ xử lý trên máy này, không lưu, không
            gửi đi.
          </p>
          {chunks.total > 1 && (
            <>
              <ProgressBar value={got / chunks.total} label={`Đã nhận ${got}/${chunks.total} mã`} />
              <p role="status">
                Đã nhận {got}/{chunks.total} mã.
                {missing.length > 0 &&
                  ` Còn thiếu mã số ${missing.join(', ')}: cứ để máy kia tự chuyển mã.`}
              </p>
            </>
          )}
          {note && <p class={p.sub}>{note}</p>}
        </>
      )}
      <div class="row">
        <Button small onClick={onClose}>
          Đóng camera
        </Button>
      </div>
    </div>
  );
}
