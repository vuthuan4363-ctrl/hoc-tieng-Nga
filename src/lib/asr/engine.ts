/** Phía trang: một worker nhận dạng dùng chung, khởi động khi cần lần đầu. */
import { asrUrls } from './model';
import type { AsrRequest, AsrResponse } from './asr.worker';
import type { HeardWord } from './score';

let worker: Worker | null = null;
let ready: Promise<void> | null = null;
let seq = 0;
const waiting = new Map<number, { ok: (w: HeardWord[]) => void; fail: (e: Error) => void }>();

function start(): Promise<void> {
  if (ready) return ready;
  worker = new Worker(new URL('./asr.worker.ts', import.meta.url), { type: 'module' });
  const w = worker;
  ready = new Promise<void>((resolve, reject) => {
    w.onmessage = (e: MessageEvent<AsrResponse>) => {
      const m = e.data;
      if (m.type === 'ready') resolve();
      else if (m.type === 'result') {
        waiting.get(m.id)?.ok(m.words);
        waiting.delete(m.id);
      } else if (m.id !== undefined) {
        waiting.get(m.id)?.fail(new Error(m.message));
        waiting.delete(m.id);
      } else reject(new Error(m.message));
    };
    w.onerror = (e) => reject(new Error(e.message || 'Không chạy được bộ chấm phát âm.'));
    w.postMessage({ type: 'init', urls: asrUrls() } satisfies AsrRequest);
  });
  ready.catch(() => stopAsr());
  return ready;
}

/** Nhận dạng một đoạn âm thanh 16 kHz mono. */
export async function recognize(samples: Float32Array): Promise<HeardWord[]> {
  await start();
  const id = ++seq;
  return new Promise<HeardWord[]>((ok, fail) => {
    waiting.set(id, { ok, fail });
    worker!.postMessage({ type: 'recognize', id, samples } satisfies AsrRequest, [samples.buffer]);
  });
}

export function stopAsr(): void {
  worker?.terminate();
  worker = null;
  ready = null;
  for (const w of waiting.values()) w.fail(new Error('Đã dừng bộ chấm phát âm.'));
  waiting.clear();
}
