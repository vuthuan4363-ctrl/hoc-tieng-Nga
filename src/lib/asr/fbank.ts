/**
 * Đặc trưng Fbank 80 dải mel kiểu Kaldi, đúng cấu hình sherpa-onnx dùng cho mô hình Zipformer
 * (kaldi-native-fbank): 16 kHz, khung 25 ms, bước 10 ms, snip_edges = false, dither = 0,
 * bỏ thành phần DC, tiền nhấn 0,97, cửa sổ Povey, FFT 512 điểm, phổ công suất, 20–7600 Hz,
 * log(max(năng lượng, FLT_EPSILON)). Mẫu vào là số thực trong [-1, 1].
 */
export const SAMPLE_RATE = 16000;
export const NUM_BINS = 80;
const FRAME_LEN = 400;
const FRAME_SHIFT = 160;
const NFFT = 512;
const PREEMPH = 0.97;
const LOW_HZ = 20;
const HIGH_HZ = SAMPLE_RATE / 2 - 400;
const EPS = 1.1920928955078125e-7; // FLT_EPSILON

const mel = (f: number) => 1127 * Math.log(1 + f / 700);

let cache: {
  win: Float64Array;
  banks: { start: number; w: Float64Array }[];
  cos: Float64Array;
  sin: Float64Array;
  rev: Uint16Array;
} | null = null;

function tables() {
  if (cache) return cache;
  const win = new Float64Array(FRAME_LEN);
  for (let i = 0; i < FRAME_LEN; i++)
    win[i] = Math.pow(0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (FRAME_LEN - 1)), 0.85);
  const nBins = NFFT / 2;
  const binW = SAMPLE_RATE / NFFT;
  const mLow = mel(LOW_HZ);
  const mHigh = mel(HIGH_HZ);
  const delta = (mHigh - mLow) / (NUM_BINS + 1);
  const banks: { start: number; w: Float64Array }[] = [];
  for (let b = 0; b < NUM_BINS; b++) {
    const left = mLow + b * delta;
    const center = left + delta;
    const right = center + delta;
    let start = -1;
    const ws: number[] = [];
    for (let i = 0; i < nBins; i++) {
      const m = mel(binW * i);
      if (m > left && m < right) {
        if (start < 0) start = i;
        ws.push(m <= center ? (m - left) / (center - left) : (right - m) / (right - center));
      }
    }
    banks.push({ start, w: Float64Array.from(ws) });
  }
  const cos = new Float64Array(NFFT / 2);
  const sin = new Float64Array(NFFT / 2);
  for (let i = 0; i < NFFT / 2; i++) {
    cos[i] = Math.cos((-2 * Math.PI * i) / NFFT);
    sin[i] = Math.sin((-2 * Math.PI * i) / NFFT);
  }
  const bits = Math.log2(NFFT);
  const rev = new Uint16Array(NFFT);
  for (let i = 0; i < NFFT; i++) {
    let r = 0;
    for (let b = 0; b < bits; b++) r |= ((i >> b) & 1) << (bits - 1 - b);
    rev[i] = r;
  }
  cache = { win, banks, cos, sin, rev };
  return cache;
}

/** FFT phức tại chỗ, cơ số 2. */
function fft(re: Float64Array, im: Float64Array) {
  const { cos, sin, rev } = tables();
  for (let i = 0; i < NFFT; i++) {
    const j = rev[i]!;
    if (j > i) {
      [re[i], re[j]] = [re[j]!, re[i]!];
      [im[i], im[j]] = [im[j]!, im[i]!];
    }
  }
  for (let size = 2; size <= NFFT; size *= 2) {
    const half = size / 2;
    const step = NFFT / size;
    for (let s = 0; s < NFFT; s += size)
      for (let k = 0; k < half; k++) {
        const c = cos[k * step]!;
        const sn = sin[k * step]!;
        const a = s + k;
        const b = a + half;
        const tr = re[b]! * c - im[b]! * sn;
        const ti = re[b]! * sn + im[b]! * c;
        re[b] = re[a]! - tr;
        im[b] = im[a]! - ti;
        re[a] = re[a]! + tr;
        im[a] = im[a]! + ti;
      }
  }
}

export function numFrames(numSamples: number): number {
  return Math.floor((numSamples + FRAME_SHIFT / 2) / FRAME_SHIFT);
}

/** Trả về mảng phẳng [số khung × 80]. */
export function fbank(samples: Float32Array): { data: Float32Array; frames: number } {
  const { win, banks } = tables();
  const n = samples.length;
  const frames = n === 0 ? 0 : numFrames(n);
  const out = new Float32Array(frames * NUM_BINS);
  const re = new Float64Array(NFFT);
  const im = new Float64Array(NFFT);
  const fr = new Float64Array(FRAME_LEN);
  for (let f = 0; f < frames; f++) {
    const start = f * FRAME_SHIFT + FRAME_SHIFT / 2 - FRAME_LEN / 2;
    let sum = 0;
    for (let i = 0; i < FRAME_LEN; i++) {
      let s = start + i;
      while (s < 0 || s >= n) s = s < 0 ? -s - 1 : 2 * n - 1 - s;
      fr[i] = samples[s]!;
      sum += fr[i]!;
    }
    const mean = sum / FRAME_LEN;
    for (let i = 0; i < FRAME_LEN; i++) fr[i] = fr[i]! - mean;
    for (let i = FRAME_LEN - 1; i > 0; i--) fr[i] = fr[i]! - PREEMPH * fr[i - 1]!;
    fr[0] = fr[0]! - PREEMPH * fr[0]!;
    re.fill(0);
    im.fill(0);
    for (let i = 0; i < FRAME_LEN; i++) re[i] = fr[i]! * win[i]!;
    fft(re, im);
    for (let b = 0; b < NUM_BINS; b++) {
      const { start: s0, w } = banks[b]!;
      let e = 0;
      for (let k = 0; k < w.length; k++) {
        const i = s0 + k;
        e += w[k]! * (re[i]! * re[i]! + im[i]! * im[i]!);
      }
      out[f * NUM_BINS + b] = Math.log(Math.max(e, EPS));
    }
  }
  return { data: out, frames };
}
