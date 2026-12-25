/**
 * Phản hồi nhẹ khi trả lời bài tập: một tiếng ngắn sinh bằng Web Audio (không cần file, không tải gì)
 * và rung `navigator.vibrate` trên máy hỗ trợ. Cả hai đều tắt được trong Cài đặt.
 */
import type { Verdict } from './grading';
import type { Settings } from './storage/types';

/** Các nốt (Hz, bắt đầu sau ms, kéo dài ms) cho từng kết quả: đúng đi lên, sai đi xuống, gần đúng ở giữa. */
export const TONES: Record<Verdict, readonly (readonly [number, number, number])[]> = {
  correct: [
    [659.25, 0, 90], // E5
    [987.77, 80, 140], // B5
  ],
  almost: [[587.33, 0, 160]], // D5
  wrong: [
    [329.63, 0, 110], // E4
    [261.63, 90, 160], // C4
  ],
};

/** Mẫu rung (ms) cho từng kết quả, ngắn và nhẹ. */
export const VIBRATION: Record<Verdict, number | number[]> = {
  correct: 15,
  almost: 25,
  wrong: [30, 60, 30],
};

/** Âm lượng tối đa (0..1), nhỏ để không giật mình. */
const GAIN = 0.08;

let ctx: AudioContext | null = null;

function audioContext(): AudioContext | null {
  if (ctx) return ctx;
  const AC =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  try {
    ctx = new AC();
  } catch {
    return null;
  }
  return ctx;
}

function playTone(v: Verdict): void {
  const ac = audioContext();
  if (!ac) return;
  if (ac.state === 'suspended') void ac.resume().catch(() => undefined);
  const t0 = ac.currentTime + 0.01;
  for (const [freq, start, dur] of TONES[v]) {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const a = t0 + start / 1000;
    const b = a + dur / 1000;
    // Lên nhanh, tắt dần để không có tiếng «bụp».
    g.gain.setValueAtTime(0, a);
    g.gain.linearRampToValueAtTime(GAIN, a + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, b);
    osc.connect(g).connect(ac.destination);
    osc.start(a);
    osc.stop(b + 0.02);
  }
}

function vibrate(v: Verdict): void {
  if (typeof navigator.vibrate !== 'function') return;
  try {
    navigator.vibrate(VIBRATION[v]);
  } catch {
    /* một số trình duyệt chặn rung khi chưa có thao tác người dùng */
  }
}

/** Phát âm và rung theo kết quả, nếu Cài đặt cho phép. */
export function answerFeedback(v: Verdict, s: Pick<Settings, 'feedbackSound' | 'haptics'>): void {
  if (s.feedbackSound) playTone(v);
  if (s.haptics) vibrate(v);
}
