/**
 * Ghi âm giọng người học (MediaRecorder), phát lại cạnh audio mẫu và vẽ dạng sóng để so sánh.
 * Âm thanh chỉ nằm trong bộ nhớ của tab — không lưu, không gửi đi đâu.
 * Nếu người học đã bật «Chấm phát âm (thử nghiệm)» trong Cài đặt, máy nghe bản ghi ngay trong trình
 * duyệt rồi đưa gợi ý (DECISIONS mục 56); không chấm điểm.
 */
import { Mic, Play, Square } from 'lucide-preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { AudioButton } from '../../components/AudioButton';
import { Button } from '../../components/ui';
import { audioUrl, type PlayRequest } from '../../lib/audio';
import { useSettings } from '../../lib/store';
import { SpeechHint, type HintState } from '../asr/SpeechHint';
import p from '../pages.module.css';

const MAX_SECONDS = 30;

type AudioCtxCtor = typeof AudioContext;
function audioCtx(): AudioContext | null {
  const w = window as unknown as { AudioContext?: AudioCtxCtor; webkitAudioContext?: AudioCtxCtor };
  const C = w.AudioContext ?? w.webkitAudioContext;
  return C ? new C() : null;
}

async function peaks(buf: ArrayBuffer, n = 160): Promise<number[] | null> {
  const ctx = audioCtx();
  if (!ctx) return null;
  try {
    const audio = await ctx.decodeAudioData(buf);
    const data = audio.getChannelData(0);
    const step = Math.max(1, Math.floor(data.length / n));
    const out: number[] = [];
    for (let i = 0; i < n; i++) {
      let m = 0;
      for (let j = i * step; j < Math.min(data.length, (i + 1) * step); j++)
        m = Math.max(m, Math.abs(data[j]!));
      out.push(m);
    }
    const max = Math.max(...out, 0.01);
    return out.map((x) => x / max);
  } catch {
    return null;
  } finally {
    void ctx.close();
  }
}

function Wave({ data, label }: { data: number[] | null; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c || !data) return;
    const dpr = window.devicePixelRatio || 1;
    const w = c.clientWidth * dpr;
    const h = c.clientHeight * dpr;
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    if (!g) return;
    g.clearRect(0, 0, w, h);
    g.fillStyle = getComputedStyle(c).color;
    const bw = w / data.length;
    data.forEach((v, i) => {
      const bh = Math.max(1, v * h * 0.9);
      g.fillRect(i * bw, (h - bh) / 2, Math.max(1, bw - 1), bh);
    });
  }, [data]);
  if (!data) return null;
  return (
    <figure style={{ margin: 0 }}>
      <canvas
        ref={ref}
        class={p.wave}
        style={{ color: 'var(--pri)' }}
        role="img"
        aria-label={label}
      />
      <figcaption class={p.sub}>{label}</figcaption>
    </figure>
  );
}

export function Recorder({ reference }: { reference?: PlayRequest }) {
  const supported =
    typeof window !== 'undefined' &&
    'MediaRecorder' in window &&
    !!navigator.mediaDevices?.getUserMedia;
  const [rec, setRec] = useState<MediaRecorder | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [mine, setMine] = useState<number[] | null>(null);
  const [ref, setRef] = useState<number[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [secs, setSecs] = useState(0);
  const playerRef = useRef<HTMLAudioElement>(null);
  const { asr } = useSettings();
  const [hint, setHint] = useState<HintState | null>(null);

  useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url]);

  const refUrl = reference ? audioUrl(reference) : null;
  useEffect(() => {
    if (!refUrl) return;
    let alive = true;
    fetch(refUrl)
      .then((r) => (r.ok ? r.arrayBuffer() : null))
      .then((b) => (b ? peaks(b) : null))
      .then((d) => alive && setRef(d))
      .catch(() => alive && setRef(null));
    return () => {
      alive = false;
    };
  }, [refUrl]);

  useEffect(() => {
    if (!rec) return;
    const id = window.setInterval(() => setSecs((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [rec]);

  useEffect(() => {
    if (rec && secs >= MAX_SECONDS) rec.stop();
  }, [secs, rec]);

  if (!supported)
    return (
      <p class="muted">Trình duyệt này không hỗ trợ ghi âm. Bạn vẫn có thể nghe mẫu và đọc theo.</p>
    );

  /** Chấm phát âm thử nghiệm: chỉ chạy khi đã bật, mọi xử lý ở ngay trên máy. */
  const listen = async (buf: ArrayBuffer) => {
    setHint({ status: 'working' });
    try {
      const [{ asrReady }, { recognize }, { to16kMono }, { compareSpeech }] = await Promise.all([
        import('../../lib/asr/model'),
        import('../../lib/asr/engine'),
        import('../../lib/asr/audio16k'),
        import('../../lib/asr/score'),
      ]);
      if (!(await asrReady())) {
        setHint({
          status: 'error',
          message: 'Mô hình chấm phát âm chưa có trên máy này. Hãy tải lại trong Cài đặt.',
        });
        return;
      }
      const words = await recognize(await to16kMono(buf));
      setHint({
        status: 'done',
        heard: words.map((w) => w.text).join(' '),
        hint: reference ? compareSpeech(reference.text, words) : null,
      });
    } catch {
      setHint({ status: 'error', message: 'Máy chưa nghe được bản ghi này. Hãy thử ghi lại.' });
    }
  };

  const start = async () => {
    setErr(null);
    setHint(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const r = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      r.ondataavailable = (e) => chunks.push(e.data);
      r.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: r.mimeType || 'audio/webm' });
        if (url) URL.revokeObjectURL(url);
        setUrl(URL.createObjectURL(blob));
        setRec(null);
        const buf = await blob.arrayBuffer();
        setMine(await peaks(buf.slice(0)));
        if (asr) void listen(buf);
      };
      setSecs(0);
      r.start();
      setRec(r);
    } catch {
      setErr('Không truy cập được micro. Hãy cho phép trình duyệt dùng micro rồi thử lại.');
    }
  };

  return (
    <div class="stack" style={{ gap: 'var(--sp-2)' }}>
      <div class="row">
        {reference && <AudioButton {...reference} withText label={`Nghe mẫu: ${reference.text}`} />}
        {rec ? (
          <Button variant="danger" onClick={() => rec.stop()}>
            <Square size={18} aria-hidden="true" /> Dừng ({secs}s)
          </Button>
        ) : (
          <Button onClick={() => void start()}>
            <Mic size={18} aria-hidden="true" /> {url ? 'Ghi lại' : 'Ghi âm'}
          </Button>
        )}
        {url && !rec && (
          <Button onClick={() => void playerRef.current?.play()}>
            <Play size={18} aria-hidden="true" /> Nghe lại giọng tôi
          </Button>
        )}
      </div>
      {rec && (
        <p role="status" class={p.sub}>
          Đang ghi âm… (tối đa {MAX_SECONDS} giây)
        </p>
      )}
      {err && <p role="alert">{err}</p>}
      {url && <audio ref={playerRef} src={url} preload="auto" />}
      {hint && <SpeechHint state={hint} />}
      {(ref || mine) && (
        <div class="stack" style={{ gap: 'var(--sp-2)' }}>
          <Wave data={ref} label="Dạng sóng giọng mẫu" />
          <Wave data={mine} label="Dạng sóng giọng của bạn" />
        </div>
      )}
    </div>
  );
}
