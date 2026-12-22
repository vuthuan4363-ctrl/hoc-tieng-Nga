/**
 * Chia mã chuyển máy (HTN2.…) thành chuỗi nhiều mã QR và ghép lại ở máy nhận.
 * Định dạng mỗi phần: `HTNP:<mã nhóm>:<số thứ tự từ 1>:<tổng số phần>:<nội dung>`.
 * Mã nhóm là băm cyrb53 của toàn bộ mã gốc: máy nhận dùng nó để kiểm tra mã ghép lại không sai lệch,
 * và để bỏ qua phần của một lần tạo mã khác.
 * Hàm thuần, không phụ thuộc giao diện hay camera.
 */
import { cyrb53 } from '../hash';
import { TRANSFER_CODE_RE } from './backup';

export const CHUNK_PREFIX = 'HTNP:';
/**
 * Số ký tự nội dung mỗi mã QR. Khoảng 800 ký tự cho QR phiên bản ~18 (mức sửa lỗi L): camera điện
 * thoại đọc được từ màn hình máy khác, trong khi QR phiên bản 40 (gần 3 000 byte) rất khó quét.
 */
export const CHUNK_SIZE = 800;

export function groupId(code: string): string {
  return cyrb53(code).toString(36);
}

export function splitTransfer(code: string, size = CHUNK_SIZE): string[] {
  const id = groupId(code);
  const n = Math.max(1, Math.ceil(code.length / size));
  return Array.from(
    { length: n },
    (_, i) => `${CHUNK_PREFIX}${id}:${i + 1}:${n}:${code.slice(i * size, (i + 1) * size)}`,
  );
}

export interface ChunkState {
  id: string | null;
  total: number;
  parts: Record<number, string>;
}

export const EMPTY_CHUNKS: ChunkState = { id: null, total: 0, parts: {} };

export type ScanResult =
  | { kind: 'progress'; state: ChunkState; got: number; total: number; added: boolean }
  /** Đủ phần (hoặc QR chứa nguyên mã / đường dẫn #/import?c=…): đây là mã chuyển máy đầy đủ. */
  | { kind: 'complete'; code: string }
  | { kind: 'ignored'; state: ChunkState; reason: string };

/** Lấy mã chuyển máy từ một QR một mã: mã chữ thuần hoặc đường dẫn có `c=`. */
function wholeCode(text: string): string | null {
  const t = text.trim();
  if (/^HTN[12]\./.test(t)) return t;
  if (!/[?&]c=/.test(t)) return null;
  return TRANSFER_CODE_RE.exec(t)?.[0] ?? null;
}

/** Thêm một nội dung QR vừa quét được vào trạng thái ghép. */
export function addScan(state: ChunkState, text: string): ScanResult {
  const whole = wholeCode(text);
  if (whole) return { kind: 'complete', code: whole };
  const t = text.trim();
  if (!t.startsWith(CHUNK_PREFIX))
    return { kind: 'ignored', state, reason: 'Đây không phải mã QR chuyển tiến độ của app.' };
  const m = /^HTNP:([0-9a-z]+):(\d+):(\d+):(.*)$/s.exec(t);
  if (!m) return { kind: 'ignored', state, reason: 'Mã QR bị hỏng, hãy quét lại.' };
  const id = m[1]!;
  const body = m[4]!;
  const i = Number(m[2]);
  const n = Number(m[3]);
  if (!(n >= 1 && n <= 500) || !(i >= 1 && i <= n))
    return { kind: 'ignored', state, reason: 'Mã QR bị hỏng, hãy quét lại.' };
  // Phần của lần tạo mã khác: bắt đầu lại với nhóm mới.
  const base: ChunkState = state.id === id ? state : { id, total: n, parts: {} };
  const added = base.parts[i] === undefined;
  const next: ChunkState = added ? { ...base, parts: { ...base.parts, [i]: body } } : base;
  const got = Object.keys(next.parts).length;
  if (got < n) return { kind: 'progress', state: next, got, total: n, added };
  const code = Array.from({ length: n }, (_, k) => next.parts[k + 1]).join('');
  if (groupId(code) !== id)
    return {
      kind: 'ignored',
      state: EMPTY_CHUNKS,
      reason: 'Các mã ghép lại không khớp nhau. Hãy tạo lại mã trên máy kia rồi quét lại từ đầu.',
    };
  return { kind: 'complete', code };
}

/** Các phần còn thiếu (số thứ tự từ 1), để hướng dẫn người dùng. */
export function missingParts(state: ChunkState): number[] {
  return Array.from({ length: state.total }, (_, k) => k + 1).filter(
    (i) => state.parts[i] === undefined,
  );
}
