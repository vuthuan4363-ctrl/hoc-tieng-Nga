/**
 * Worker nhận dạng giọng nói (thử nghiệm): đọc mô hình từ Cache API, chạy ONNX Runtime Web
 * (WebAssembly, một luồng — không cần SharedArrayBuffer hay header COOP/COEP), trả về các từ nghe được.
 * Âm thanh chỉ đi từ trang vào worker này, không gửi ra ngoài.
 */
import * as ort from 'onnxruntime-web/wasm';
import { fbank, NUM_BINS } from './fbank';
import { greedyDecode, parseTokens, tokensToWords, type TransducerRunner } from './decode';
import { ASR_CACHE, type AsrUrls } from './model';
import type { HeardWord } from './score';

export type AsrRequest =
  { type: 'init'; urls: AsrUrls } | { type: 'recognize'; id: number; samples: Float32Array };
export type AsrResponse =
  | { type: 'ready' }
  | { type: 'result'; id: number; words: HeardWord[] }
  | { type: 'error'; id?: number; message: string };

let runner: TransducerRunner | null = null;
let table: string[] = [];

async function read(url: string): Promise<ArrayBuffer> {
  const c = await caches.open(ASR_CACHE);
  const hit = await c.match(url);
  if (!hit) throw new Error('Chưa tải mô hình chấm phát âm.');
  return hit.arrayBuffer();
}

async function init(urls: AsrUrls): Promise<void> {
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.proxy = false;
  // Lõi WebAssembly lấy từ bộ nhớ đệm của app: ONNX Runtime không tự tải gì từ mạng.
  ort.env.wasm.wasmBinary = await read(urls.ort);
  const opts: ort.InferenceSession.SessionOptions = { executionProviders: ['wasm'] };
  const [enc, dec, joi] = await Promise.all(
    (['encoder', 'decoder', 'joiner'] as const).map(async (k) =>
      ort.InferenceSession.create(new Uint8Array(await read(urls[k])), opts),
    ),
  );
  table = parseTokens(new TextDecoder().decode(await read(urls.tokens)));
  runner = {
    async encode(f, frames) {
      const o = await enc!.run({
        x: new ort.Tensor('float32', f, [1, frames, NUM_BINS]),
        x_lens: new ort.Tensor('int64', BigInt64Array.from([BigInt(frames)]), [1]),
      });
      const out = o.encoder_out!;
      return { out: out.data as Float32Array, frames: out.dims[1]!, dim: out.dims[2]! };
    },
    async decode(c) {
      const o = await dec!.run({
        y: new ort.Tensor('int64', BigInt64Array.from(c.map((x) => BigInt(x))), [1, c.length]),
      });
      return o.decoder_out!.data as Float32Array;
    },
    async join(e, d) {
      const o = await joi!.run({
        encoder_out: new ort.Tensor('float32', e, [1, e.length]),
        decoder_out: new ort.Tensor('float32', d, [1, d.length]),
      });
      return o.logit!.data as Float32Array;
    },
  };
}

const post = (m: AsrResponse) => (self as unknown as Worker).postMessage(m);

self.onmessage = async (e: MessageEvent<AsrRequest>) => {
  const m = e.data;
  try {
    if (m.type === 'init') {
      if (!runner) await init(m.urls);
      post({ type: 'ready' });
    } else {
      if (!runner) throw new Error('Mô hình chưa sẵn sàng.');
      const f = fbank(m.samples);
      const words = tokensToWords(await greedyDecode(runner, f.data, f.frames), table);
      post({ type: 'result', id: m.id, words });
    }
  } catch (err) {
    post({
      type: 'error',
      ...(m.type === 'recognize' ? { id: m.id } : {}),
      message: err instanceof Error ? err.message : String(err),
    });
  }
};
