/**
 * Phát audio đóng gói sẵn (public/audio/<cấp>/<hash>.mp3).
 * Có bản thu người thật (public/audio/human/<hash>.mp3, liệt kê trong catalog.humanAudio) thì
 * dùng bản đó trước. Thiếu file hoặc lỗi → giọng máy → Web Speech API của trình duyệt (ru-RU).
 * Không gửi âm thanh hay văn bản đi đâu.
 */
import { loadCatalog } from './data';
import { audioKey } from './hash';
import { stripStress } from './russian';
import { coarseDevice, track } from './analytics';
import { applyRate, speedFor } from './audioSpeed';

export type AudioBucket = string; // 'a0'…'c2' | 'common'

export interface PlayRequest {
  text: string;
  voice?: string;
  bucket: AudioBucket;
  /** Tốc độ cố định (ví dụ nút «nghe chậm»). Bỏ trống: theo lựa chọn tốc độ của người học cho cấp này. */
  rate?: number;
  /** Cấp dùng để chọn tốc độ mặc định khi `bucket` không phải cấp (ví dụ 'common' ở test xếp lớp). */
  level?: string;
}

/** Tốc độ thực sự phát: `rate` cố định nếu có, không thì lựa chọn của người học (audioSpeed.ts). */
export function rateOf(req: Pick<PlayRequest, 'rate' | 'bucket' | 'level'>): number {
  return req.rate ?? speedFor(req.level ?? req.bucket);
}

const BASE = import.meta.env.BASE_URL;
let current: HTMLAudioElement | null = null;
type State = { playing: string | null };
const state: State = { playing: null };
const listeners = new Set<(s: State) => void>();

function setPlaying(id: string | null) {
  state.playing = id;
  listeners.forEach((l) => l({ ...state }));
}

export function onAudioState(l: (s: State) => void): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}

/** Khoá các đoạn có bản thu người thật; null khi chưa đọc danh mục. */
let human: Set<string> | null = null;
let humanLoading: Promise<void> | null = null;

export function setHumanAudio(keys: readonly string[]): void {
  human = new Set(keys);
}

/** Đọc danh sách bản thu người thật từ danh mục (một lần). Gọi sớm khi mở ứng dụng. */
export function loadHumanAudio(): Promise<void> {
  if (human) return Promise.resolve();
  humanLoading ??= loadCatalog()
    .then((c) => setHumanAudio(c.humanAudio ?? []))
    .catch(() => {
      humanLoading = null;
    });
  return humanLoading;
}

export function keyOf(req: Pick<PlayRequest, 'text' | 'voice'>): string {
  return audioKey(req.voice ?? 'kseniya', req.text);
}

/** File giọng máy. */
export function machineUrl(req: PlayRequest): string {
  return `${BASE}audio/${req.bucket}/${keyOf(req)}.mp3`;
}

export function hasHumanAudio(req: Pick<PlayRequest, 'text' | 'voice'>): boolean {
  return human?.has(keyOf(req)) ?? false;
}

/** File nên phát: bản thu người thật nếu có, không thì giọng máy. */
export function audioUrl(req: PlayRequest): string {
  return hasHumanAudio(req) ? `${BASE}audio/human/${keyOf(req)}.mp3` : machineUrl(req);
}

export function requestId(req: PlayRequest): string {
  return `${req.bucket}|${req.voice ?? 'kseniya'}|${req.rate ?? 1}|${req.text}`;
}

let cancelCurrent: (() => void) | null = null;
let audioErrors = 0;
let generation = 0;

export function stopAudio(): void {
  generation++;
  if (current) {
    current.pause();
    current = null;
  }
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  cancelCurrent?.();
  cancelCurrent = null;
  setPlaying(null);
}

function speakFallback(req: PlayRequest): Promise<boolean> {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) return resolve(false);
    const u = new SpeechSynthesisUtterance(stripStress(req.text));
    u.lang = 'ru-RU';
    u.rate = rateOf(req) * 0.9;
    const ru = speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith('ru'));
    if (ru) u.voice = ru;
    u.onend = () => resolve(true);
    u.onerror = () => resolve(false);
    cancelCurrent = () => resolve(false);
    speechSynthesis.speak(u);
  });
}

/**
 * Phát một đoạn. Trả về true khi phát xong, false nếu bị dừng giữa chừng
 * hoặc không phát được bằng cả file audio lẫn Web Speech.
 */
export async function play(req: PlayRequest): Promise<boolean> {
  stopAudio();
  const gen = generation;
  setPlaying(requestId(req));
  // Danh mục thường đã có sẵn trong bộ nhớ nên chờ ở đây gần như tức thì.
  if (!human) await loadHumanAudio();
  if (gen !== generation) return false;
  const urls = [...new Set([audioUrl(req), machineUrl(req)])];
  let fileOk = false;
  for (const url of urls) {
    const el = new Audio(url);
    // Đổi tốc độ nhưng giữ nguyên cao độ giọng.
    applyRate(el, rateOf(req));
    current = el;
    fileOk = await new Promise<boolean>((resolve) => {
      el.onended = () => resolve(true);
      el.onerror = () => resolve(false);
      cancelCurrent = () => resolve(false);
      el.play().catch(() => resolve(false));
    });
    if (gen !== generation) return false; // đã bị dừng hoặc thay bằng đoạn khác
    if (fileOk) break;
  }
  let ok = fileOk;
  if (!fileOk) {
    current = null;
    ok = await speakFallback(req);
    // Bộ đếm ẩn danh (nếu đã đồng ý): loại lỗi, loại máy, trình duyệt; không gửi câu đang đọc.
    if (gen === generation && audioErrors++ < 3)
      track('Lỗi audio', {
        loai: ok ? 'không phát được file, đã đọc bằng giọng máy' : 'không phát được',
        ...coarseDevice(),
      });
  }
  if (gen === generation) {
    cancelCurrent = null;
    current = null;
    setPlaying(null);
  }
  return ok && gen === generation;
}

/** Phát lần lượt nhiều đoạn (ví dụ cả đoạn hội thoại); dừng khi người dùng bấm dừng. */
export async function playSequence(
  reqs: PlayRequest[],
  onIndex?: (i: number) => void,
): Promise<void> {
  for (let i = 0; i < reqs.length; i++) {
    onIndex?.(i);
    const ok = await play(reqs[i]!);
    if (!ok) break;
    await new Promise((r) => setTimeout(r, 350));
  }
  onIndex?.(-1);
}
