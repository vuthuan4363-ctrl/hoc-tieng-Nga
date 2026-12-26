/**
 * Giải mã tham lam (greedy search) cho mô hình transducer Zipformer (encoder, decoder ngữ cảnh 2 token,
 * joiner), giống cách sherpa-onnx làm với mô hình offline: mỗi khung sau encoder chọn token có điểm cao
 * nhất; bỏ qua «trống» (blank) và <unk>.
 */
import type { HeardWord } from './score';

export interface TransducerRunner {
  encode(
    feats: Float32Array,
    frames: number,
  ): Promise<{ out: Float32Array; frames: number; dim: number }>;
  decode(context: readonly number[]): Promise<Float32Array>;
  join(enc: Float32Array, dec: Float32Array): Promise<Float32Array>;
}

export interface DecodeResult {
  tokens: number[];
  /** Xác suất (softmax) của từng token được chọn: dùng để báo «chưa chắc». */
  probs: number[];
}

export const BLANK = 0;
export const UNK = 2;
const CONTEXT = 2;

export async function greedyDecode(
  r: TransducerRunner,
  feats: Float32Array,
  frames: number,
): Promise<DecodeResult> {
  const res: DecodeResult = { tokens: [], probs: [] };
  if (frames === 0) return res;
  const enc = await r.encode(feats, frames);
  const ctx: number[] = Array<number>(CONTEXT).fill(BLANK);
  let dec = await r.decode(ctx);
  for (let t = 0; t < enc.frames; t++) {
    const logit = await r.join(enc.out.subarray(t * enc.dim, (t + 1) * enc.dim), dec);
    let best = 0;
    for (let i = 1; i < logit.length; i++) if (logit[i]! > logit[best]!) best = i;
    if (best === BLANK || best === UNK) continue;
    let z = 0;
    for (let i = 0; i < logit.length; i++) z += Math.exp(logit[i]! - logit[best]!);
    res.tokens.push(best);
    res.probs.push(1 / z);
    ctx.shift();
    ctx.push(best);
    dec = await r.decode(ctx);
  }
  return res;
}

/** Đọc bảng token dạng «ký_hiệu số» mỗi dòng. */
export function parseTokens(text: string): string[] {
  const table: string[] = [];
  for (const line of text.split('\n')) {
    const m = /^(\S+)\s+(\d+)$/.exec(line.trim());
    if (m) table[Number(m[2])] = m[1]!;
  }
  return table;
}

/** Ghép token BPE (▁ = đầu từ) thành từ, kèm xác suất thấp nhất trong từ. */
export function tokensToWords(r: DecodeResult, table: readonly string[]): HeardWord[] {
  const words: HeardWord[] = [];
  r.tokens.forEach((t, k) => {
    const s = table[t] ?? '';
    const p = r.probs[k] ?? 0;
    const piece = s.replace(/▁/g, '');
    const last = words[words.length - 1];
    if (s.startsWith('▁') || !last) {
      if (piece) words.push({ text: piece, prob: p });
      else words.push({ text: '', prob: p });
    } else {
      last.text += piece;
      last.prob = Math.min(last.prob, p);
    }
  });
  return words.filter((w) => w.text);
}
