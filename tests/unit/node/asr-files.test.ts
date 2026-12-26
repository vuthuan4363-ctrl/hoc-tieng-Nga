/**
 * Tệp mô hình chấm phát âm tự host khớp danh sách (đường dẫn, kích thước, sha256) trong
 * src/lib/asr/model.ts; kích thước lõi ONNX Runtime khớp gói đã cài.
 */
import { createHash } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const src = readFileSync('src/lib/asr/model.ts', 'utf8');
const num = (s: string) => Number(s.replace(/_/g, ''));

describe('tệp mô hình tự host', () => {
  it('kích thước và sha256 trong danh sách khớp tệp trong public/asr', () => {
    const files = [
      ...src.matchAll(/path: '(asr\/[^']+)',\s*bytes: ([\d_]+),\s*sha256: '([0-9a-f]{64})'/g),
    ];
    expect(files).toHaveLength(4);
    for (const [, path, bytes, sha] of files) {
      const f = `public/${path!}`;
      expect(statSync(f).size).toBe(num(bytes!));
      expect(createHash('sha256').update(readFileSync(f)).digest('hex')).toBe(sha);
    }
  });
  it('kích thước lõi ONNX Runtime Web khớp gói trong node_modules', () => {
    const m = /ORT_WASM_BYTES = ([\d_]+);/.exec(src);
    expect(statSync('node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm').size).toBe(
      num(m![1]!),
    );
  });
});
