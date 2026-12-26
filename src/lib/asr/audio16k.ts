/** Đổi bản ghi âm (webm/ogg/mp4…) thành mẫu số thực 16 kHz mono, thêm khoảng lặng ngắn hai đầu. */
import { SAMPLE_RATE } from './fbank';

type Ctor<T> = new (...a: never[]) => T;

export async function to16kMono(buf: ArrayBuffer): Promise<Float32Array> {
  const w = window as unknown as {
    AudioContext?: Ctor<AudioContext>;
    webkitAudioContext?: Ctor<AudioContext>;
    OfflineAudioContext?: typeof OfflineAudioContext;
    webkitOfflineAudioContext?: typeof OfflineAudioContext;
  };
  const AC = w.AudioContext ?? w.webkitAudioContext;
  const OAC = w.OfflineAudioContext ?? w.webkitOfflineAudioContext;
  if (!AC || !OAC) throw new Error('Trình duyệt không xử lý được âm thanh.');
  const ctx = new AC();
  let decoded: AudioBuffer;
  try {
    decoded = await ctx.decodeAudioData(buf);
  } finally {
    void ctx.close();
  }
  const len = Math.max(1, Math.ceil(decoded.duration * SAMPLE_RATE));
  const off = new OAC(1, len, SAMPLE_RATE);
  const src = off.createBufferSource();
  src.buffer = decoded;
  src.connect(off.destination);
  src.start();
  const out = (await off.startRendering()).getChannelData(0);
  const head = Math.round(0.25 * SAMPLE_RATE);
  const tail = Math.round(0.5 * SAMPLE_RATE);
  const padded = new Float32Array(out.length + head + tail);
  padded.set(out, head);
  return padded;
}
