/**
 * Phát audio đóng gói sẵn (public/audio/<cấp>/<hash>.mp3).
 * Thiếu file hoặc lỗi → dùng Web Speech API của trình duyệt (giọng ru-RU) nếu có.
 * Không gửi âm thanh hay văn bản đi đâu.
 */
import { audioKey } from './hash';
import { stripStress } from './russian';

export type AudioBucket = string; // 'a0'…'c2' | 'common'

export interface PlayRequest {
  text: string;
  voice?: string;
  bucket: AudioBucket;
  rate?: number;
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

export function audioUrl(req: PlayRequest): string {
  return `${BASE}audio/${req.bucket}/${audioKey(req.voice ?? 'denis', req.text)}.mp3`;
}

export function requestId(req: PlayRequest): string {
  return `${req.bucket}|${req.voice ?? 'denis'}|${req.text}`;
}

let cancelCurrent: (() => void) | null = null;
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
    u.rate = req.rate ?? 0.9;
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
  const el = new Audio(audioUrl(req));
  el.playbackRate = req.rate ?? 1;
  current = el;
  const fileOk = await new Promise<boolean>((resolve) => {
    el.onended = () => resolve(true);
    el.onerror = () => resolve(false);
    cancelCurrent = () => resolve(false);
    el.play().catch(() => resolve(false));
  });
  if (gen !== generation) return false; // đã bị dừng hoặc thay bằng đoạn khác
  let ok = fileOk;
  if (!fileOk) {
    current = null;
    ok = await speakFallback(req);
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
