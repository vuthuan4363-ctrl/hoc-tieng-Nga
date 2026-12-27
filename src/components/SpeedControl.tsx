import { Gauge } from 'lucide-preact';
import { useContext } from 'preact/hooks';
import {
  SPEEDS,
  SpeedLockContext,
  bandOf,
  setSpeed,
  useAudioSpeed,
  type Speed,
} from '../lib/audioSpeed';

const LABEL: Record<Speed, string> = { 0.5: '0.5×', 0.75: '0.75×', 1: '1×' };

interface Props {
  /** Cấp của nội dung đang nghe ('a0'…'c2'); quyết định nhóm tốc độ (A0–A1 hay từ A2). */
  level: string | undefined;
  /** Hiện tên nhóm cấp (trang Cài đặt). */
  showBand?: boolean;
}

/** Bộ chọn tốc độ audio 0.5× / 0.75× / 1×. Lựa chọn lưu trên máy, áp dụng cho mọi audio cùng nhóm cấp. */
export function SpeedControl({ level, showBand }: Props) {
  const speed = useAudioSpeed(level);
  const lock = useContext(SpeedLockContext);
  const band = bandOf(level);
  const name = `Tốc độ audio${showBand ? (band === 'basic' ? ' A0–A1' : ' từ A2') : ''}`;
  if (lock !== null)
    return (
      <p class="speed-locked muted">
        <Gauge size={16} aria-hidden="true" /> Tốc độ {LABEL[lock]} như phòng thi
      </p>
    );
  return (
    <div class="speed-control" role="radiogroup" aria-label={name} data-speed-band={band}>
      <Gauge size={18} aria-hidden="true" class="speed-icon" />
      {showBand && <span class="speed-band">{band === 'basic' ? 'A0–A1' : 'Từ A2'}</span>}
      {SPEEDS.map((v) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={speed === v}
          class="speed-option"
          onClick={() => setSpeed(level, v)}
          onKeyDown={(e) => {
            // Mũi tên trái / phải chuyển lựa chọn như một nhóm radio.
            const i = SPEEDS.indexOf(speed);
            const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
            if (!d) return;
            e.preventDefault();
            const next = SPEEDS[Math.min(SPEEDS.length - 1, Math.max(0, i + d))]!;
            setSpeed(level, next);
            const group = (e.currentTarget as HTMLElement).parentElement;
            group
              ?.querySelectorAll<HTMLButtonElement>('.speed-option')
              [SPEEDS.indexOf(next)]?.focus();
          }}
          tabIndex={speed === v ? 0 : -1}
        >
          {LABEL[v]}
        </button>
      ))}
    </div>
  );
}

/** Hai bộ chọn (A0–A1 và từ A2) cho trang có audio nhiều cấp: từ điển, ôn tập, trò chơi, cài đặt. */
export function SpeedControls() {
  return (
    <div class="row" style={{ gap: 'var(--sp-2)', flexWrap: 'wrap' }}>
      <SpeedControl level="a1" showBand />
      <SpeedControl level="a2" showBand />
    </div>
  );
}
