/**
 * Tốc độ phát audio (0.5× / 0.75× / 1×), dùng chung cho mọi chỗ phát audio của ứng dụng.
 *
 * - Hai nhóm cấp độ có lựa chọn riêng: «sơ cấp» (A0–A1, mặc định 0.75×) và «từ A2» (mặc định 1×).
 *   Chọn 0.75× khi học A1 không làm chậm audio B1 về sau (DECISIONS mục 76).
 * - Lựa chọn lưu ở localStorage của trình duyệt này (không phải dữ liệu cá nhân, không gửi đi đâu).
 * - Trình phát luôn giữ nguyên cao độ giọng (preservesPitch) khi đổi tốc độ.
 */
import { createContext } from 'preact';
import { useEffect, useState } from 'preact/hooks';

export const SPEEDS = [0.5, 0.75, 1] as const;
export type Speed = (typeof SPEEDS)[number];
export type SpeedBand = 'basic' | 'main';

const KEY = 'htn-audio-speed';
const DEFAULTS: Record<SpeedBand, Speed> = { basic: 0.75, main: 1 };

/** Cấp (hoặc nhóm audio 'a0'…'c2') → nhóm tốc độ. Không rõ cấp thì coi như từ A2. */
export function bandOf(level: string | undefined): SpeedBand {
  return level === 'a0' || level === 'a1' ? 'basic' : 'main';
}

function isSpeed(v: unknown): v is Speed {
  return SPEEDS.includes(v as Speed);
}

let saved: Partial<Record<SpeedBand, Speed>> | null = null;
const listeners = new Set<() => void>();

function read(): Partial<Record<SpeedBand, Speed>> {
  if (saved) return saved;
  saved = {};
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null') as unknown;
    if (raw && typeof raw === 'object') {
      for (const b of ['basic', 'main'] as const) {
        const v = (raw as Record<string, unknown>)[b];
        if (isSpeed(v)) saved[b] = v;
      }
    }
  } catch {
    /* localStorage bị chặn hoặc hỏng: dùng mặc định */
  }
  return saved;
}

/** Tốc độ đang dùng cho một cấp (lựa chọn đã lưu, không có thì mặc định theo cấp). */
export function speedFor(level: string | undefined): Speed {
  const b = bandOf(level);
  return read()[b] ?? DEFAULTS[b];
}

export function setSpeed(level: string | undefined, v: Speed): void {
  const next = { ...read(), [bandOf(level)]: v };
  saved = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* chỉ nhớ trong phiên này */
  }
  listeners.forEach((l) => l());
}

/** Chỉ dùng trong test. */
export function resetSpeedCache(): void {
  saved = null;
}

export function onSpeedChange(l: () => void): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}

/** Nút «nghe chậm» (ốc sên): chậm hơn một nấc so với tốc độ đang chọn, thấp nhất 0.5×. */
export function slowerThan(v: Speed): Speed {
  const i = SPEEDS.indexOf(v);
  return SPEEDS[Math.max(0, i - 1)]!;
}

export function useAudioSpeed(level: string | undefined): Speed {
  const [v, setV] = useState(() => speedFor(level));
  useEffect(() => {
    setV(speedFor(level));
    return onSpeedChange(() => setV(speedFor(level)));
  }, [level]);
  return v;
}

/** Giữ nguyên cao độ giọng khi đổi tốc độ (Safari cũ dùng tên có tiền tố). */
export function applyRate(el: HTMLMediaElement, rate: number): void {
  el.preservesPitch = true;
  (el as HTMLMediaElement & { webkitPreservesPitch?: boolean }).webkitPreservesPitch = true;
  el.defaultPlaybackRate = rate;
  el.playbackRate = rate;
}

/**
 * Khoá tốc độ cho cả một vùng giao diện (chế độ «thi như thật»: luôn 1× như phòng thi ТРКИ).
 * null: không khoá, người học tự chọn.
 */
export const SpeedLockContext = createContext<Speed | null>(null);
