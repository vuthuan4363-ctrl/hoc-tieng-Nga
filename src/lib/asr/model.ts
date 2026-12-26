/**
 * Mô hình chấm phát âm (thử nghiệm): Vosk small-ru Zipformer int8 + phần lõi WebAssembly của
 * ONNX Runtime Web. Tất cả tự host cùng app; chỉ tải khi người học bấm bật, lưu trong Cache API riêng
 * (không nằm trong precache của service worker) và xoá được. Âm thanh không rời khỏi máy.
 */
import ortWasmUrl from 'onnxruntime-web/ort-wasm-simd-threaded.wasm?url';

export const ASR_CACHE = 'htn-asr-v1';

export interface AsrFile {
  key: 'encoder' | 'decoder' | 'joiner' | 'tokens' | 'ort';
  path: string;
  bytes: number;
  /** sha256 (hex) để kiểm tra sau khi tải; phần lõi ONNX Runtime đi cùng bản build nên không cần. */
  sha256?: string;
}

/** Kích thước tệp lõi ONNX Runtime Web (kiểm bằng unit test với node_modules). */
export const ORT_WASM_BYTES = 14_848_852;

export const ASR_FILES: readonly AsrFile[] = [
  {
    key: 'encoder',
    path: 'asr/vosk-small-ru/encoder.int8.onnx',
    bytes: 25_090_964,
    sha256: '75653125bf3621d86a2b140ffd84a1c3b7610fc8cd49f2b6d70cf5786be0d085',
  },
  {
    key: 'decoder',
    path: 'asr/vosk-small-ru/decoder.int8.onnx',
    bytes: 1_307_950,
    sha256: '435752764fb93c3e3e8d2537b9d008700114c7e126461e7808de30ef4aed4696',
  },
  {
    key: 'joiner',
    path: 'asr/vosk-small-ru/joiner.int8.onnx',
    bytes: 259_572,
    sha256: 'a93e0afc2c82e94d366157b4a8b5f4cba6973ddea8f36ac94010b430be7823f1',
  },
  {
    key: 'tokens',
    path: 'asr/vosk-small-ru/tokens.txt',
    bytes: 6_388,
    sha256: '93bbbc0bae6b78c0bbb743d4aa9fded3bb5ff3aac5f0200e3a769a5a05e0fdf6',
  },
  { key: 'ort', path: ortWasmUrl, bytes: ORT_WASM_BYTES },
];

export const ASR_TOTAL_BYTES = ASR_FILES.reduce((a, f) => a + f.bytes, 0);

/** «≈ 39 MB» */
export function mb(bytes: number): string {
  return `${(bytes / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 0 })} MB`;
}

export type AsrUrls = Record<AsrFile['key'], string>;

export function asrUrls(): AsrUrls {
  const out = {} as AsrUrls;
  for (const f of ASR_FILES) out[f.key] = new URL(f.path, document.baseURI).href;
  return out;
}

export function asrSupported(): boolean {
  return (
    typeof caches !== 'undefined' &&
    typeof Worker !== 'undefined' &&
    typeof WebAssembly === 'object' &&
    !!globalThis.crypto?.subtle
  );
}

/** Đã tải đủ mô hình chưa. */
export async function asrReady(): Promise<boolean> {
  if (!asrSupported()) return false;
  // caches.open() tạo bộ nhớ đệm rỗng nếu chưa có: kiểm tra trước để «Xoá mô hình» xoá hẳn.
  if (!(await caches.has(ASR_CACHE))) return false;
  const c = await caches.open(ASR_CACHE);
  const urls = asrUrls();
  for (const f of ASR_FILES) if (!(await c.match(urls[f.key]))) return false;
  return true;
}

async function sha256Hex(buf: ArrayBuffer): Promise<string> {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', buf));
  return Array.from(d, (b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Tải các tệp còn thiếu vào Cache API, báo tiến độ theo byte. Tệp nào sai sha256 thì không lưu
 * và báo lỗi. Có thể huỷ bằng AbortSignal; phần đã tải xong vẫn giữ để lần sau tải tiếp.
 */
export async function downloadAsr(
  onProgress: (loaded: number, total: number) => void,
  signal?: AbortSignal,
): Promise<void> {
  const c = await caches.open(ASR_CACHE);
  const urls = asrUrls();
  let done = 0;
  onProgress(0, ASR_TOTAL_BYTES);
  for (const f of ASR_FILES) {
    const url = urls[f.key];
    if (await c.match(url)) {
      done += f.bytes;
      onProgress(done, ASR_TOTAL_BYTES);
      continue;
    }
    const res = await fetch(url, { signal, cache: 'no-store' });
    if (!res.ok || !res.body) throw new Error(`Không tải được ${f.path} (${res.status})`);
    const reader = res.body.getReader();
    const parts: Uint8Array[] = [];
    let got = 0;
    for (;;) {
      const { done: end, value } = await reader.read();
      if (end) break;
      parts.push(value);
      got += value.length;
      onProgress(done + Math.min(got, f.bytes), ASR_TOTAL_BYTES);
    }
    const blob = new Blob(parts as BlobPart[]);
    const buf = await blob.arrayBuffer();
    if (f.sha256 && (await sha256Hex(buf)) !== f.sha256)
      throw new Error(`Tệp ${f.path} tải về bị hỏng, hãy thử lại.`);
    const type = f.key === 'ort' ? 'application/wasm' : 'application/octet-stream';
    await c.put(url, new Response(blob, { headers: { 'Content-Type': type } }));
    done += f.bytes;
    onProgress(done, ASR_TOTAL_BYTES);
  }
}

export async function removeAsr(): Promise<void> {
  if (typeof caches !== 'undefined') await caches.delete(ASR_CACHE);
}
