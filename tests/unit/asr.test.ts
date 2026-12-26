/**
 * Chấm phát âm thử nghiệm (UX2-5b): đặc trưng Fbank khớp kaldi-native-fbank, giải mã transducer,
 * ghép token thành từ, so với câu mẫu (chỉ gợi ý). Tệp mô hình: tests/unit/node/asr-files.test.ts.
 */
import { describe, expect, it } from 'vitest';
import { fbank, numFrames } from '../../src/lib/asr/fbank';
import {
  greedyDecode,
  parseTokens,
  tokensToWords,
  type TransducerRunner,
} from '../../src/lib/asr/decode';
import { compareSpeech, fold, plain } from '../../src/lib/asr/score';
import ref from './fixtures/fbank-ref.json';

describe('Fbank kiểu Kaldi', () => {
  it('khớp kaldi-native-fbank (snip_edges = false, 80 dải mel) trên tín hiệu tổng hợp', () => {
    const x = new Float32Array(ref.samples);
    for (let i = 0; i < x.length; i++)
      x[i] =
        0.3 * Math.sin((2 * Math.PI * 440 * i) / 16000) +
        0.2 * Math.sin((2 * Math.PI * 1234 * i) / 16000 + 0.5) +
        0.05 * (((i * 7919) % 101) / 101 - 0.5);
    const { data, frames } = fbank(x);
    expect(frames).toBe(ref.frames);
    for (const [k, row] of Object.entries(ref.rows) as [string, number[]][])
      row.forEach((v, b) => expect(Math.abs(data[Number(k) * 80 + b]! - v)).toBeLessThan(2e-3));
  });
  it('số khung theo snip_edges = false; tín hiệu rỗng thì không có khung', () => {
    expect(numFrames(16000)).toBe(100);
    expect(numFrames(80)).toBe(1);
    expect(fbank(new Float32Array(0)).frames).toBe(0);
  });
});

describe('giải mã transducer', () => {
  // Mô hình giả: khung t «phát» token theo kịch bản, còn lại là trống (blank = 0).
  const script = [5, 0, 7, 2, 0, 9];
  const runner = (calls: number[][]): TransducerRunner => ({
    encode: async (_f, frames) => ({
      out: Float32Array.from({ length: script.length }, (_, t) => t),
      frames: Math.min(frames, script.length),
      dim: 1,
    }),
    decode: async (ctx) => {
      calls.push([...ctx]);
      return new Float32Array([0]);
    },
    join: async (enc) => {
      const logit = new Float32Array(12).fill(-5);
      logit[script[enc[0]!]!] = 5;
      return logit;
    },
  });
  it('bỏ trống và <unk>, ngữ cảnh decoder là 2 token cuối', async () => {
    const calls: number[][] = [];
    const r = await greedyDecode(runner(calls), new Float32Array(6 * 80), 6);
    expect(r.tokens).toEqual([5, 7, 9]);
    expect(calls).toEqual([
      [0, 0],
      [0, 5],
      [5, 7],
      [7, 9],
    ]);
    r.probs.forEach((p) => expect(p).toBeGreaterThan(0.99));
  });
  it('ghép token BPE thành từ, xác suất từ = token kém chắc nhất', () => {
    const table = parseTokens('<blk> 0\n<sos/eos> 1\n<unk> 2\n▁э 3\nто 4\n▁ 5\nбанк 6\n');
    expect(table[6]).toBe('банк');
    const words = tokensToWords({ tokens: [3, 4, 5, 6], probs: [0.9, 0.4, 0.99, 0.8] }, table);
    expect(words).toEqual([
      { text: 'это', prob: 0.4 },
      { text: 'банк', prob: 0.8 },
    ]);
  });
});

describe('so với câu mẫu (chỉ gợi ý)', () => {
  const heard = (s: string, prob = 0.9) => s.split(' ').map((text) => ({ text, prob }));
  it('chuẩn hoá: bỏ trọng âm, ё → е, dấu câu; gộp nguyên âm hay bị giảm', () => {
    expect(plain('Э́то нос, а э́то рот.')).toBe('это нос а это рот');
    expect(plain('Ёлка')).toBe('елка');
    expect(fold('мы́ло')).toBe(fold('мыла'));
    expect(fold('был')).not.toBe(fold('бил'));
  });
  it('khớp hết thì «match», giữ cách viết có trọng âm của câu mẫu', () => {
    const h = compareSpeech('Э́то банк.', heard('это банк'));
    expect(h.verdict).toBe('match');
    expect(h.words).toEqual([
      { text: 'Э́то', mark: 'ok' },
      { text: 'банк', mark: 'ok' },
    ]);
  });
  it('đọc giảm nguyên âm đúng (máy chép «мыла» cho мы́ло) vẫn khớp', () => {
    expect(compareSpeech('Мы́ло', heard('мыла')).verdict).toBe('match');
  });
  it('từ nghe khác hoặc thiếu thì «chưa rõ», không bao giờ là «sai»', () => {
    const h = compareSpeech('Там парк и мост.', heard('там парк мозг'));
    expect(h.verdict).toBe('partial');
    expect(h.words.map((w) => w.mark)).toEqual(['ok', 'ok', 'unclear', 'unclear']);
  });
  it('máy không chắc (xác suất thấp) thì không tính là khớp', () => {
    const h = compareSpeech('Вот метро́.', [
      { text: 'вот', prob: 0.3 },
      { text: 'метро', prob: 0.95 },
    ]);
    expect(h.words.map((w) => w.mark)).toEqual(['unclear', 'ok']);
  });
  it('không nghe ra gì thì «unsure»', () => {
    expect(compareSpeech('Э́то банк.', []).verdict).toBe('unsure');
    expect(compareSpeech('Э́то банк.', heard('кот')).verdict).toBe('unsure');
  });
});
