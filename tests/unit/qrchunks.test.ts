import { describe, expect, it } from 'vitest';
import {
  addScan,
  EMPTY_CHUNKS,
  missingParts,
  splitTransfer,
  type ChunkState,
} from '../../src/lib/storage/qrchunks';

const CODE = 'HTN1.' + 'AbCd-_09xyz'.repeat(300); // 3 305 ký tự

function feed(texts: string[]) {
  let st: ChunkState = EMPTY_CHUNKS;
  const out = [];
  for (const t of texts) {
    const r = addScan(st, t);
    out.push(r);
    if (r.kind !== 'complete') st = r.state;
  }
  return out;
}

describe('chuỗi nhiều mã QR', () => {
  it('chia đều theo cỡ, ghép lại đúng mã gốc dù quét lộn thứ tự và trùng lặp', () => {
    const parts = splitTransfer(CODE, 800);
    expect(parts).toHaveLength(5);
    expect(parts[0]).toMatch(/^HTNP:[0-9a-z]+:1:5:HTN1\./);
    const res = feed([parts[3]!, parts[0]!, parts[3]!, parts[4]!, parts[1]!, parts[2]!]);
    expect(res[2]).toMatchObject({ kind: 'progress', got: 2, total: 5, added: false });
    expect(res.at(-1)).toEqual({ kind: 'complete', code: CODE });
  });

  it('mã ngắn: một phần', () => {
    expect(splitTransfer('HTN1.abc')).toEqual([expect.stringMatching(/:1:1:HTN1\.abc$/)]);
  });

  it('nhận cả QR một mã kiểu cũ (đường dẫn #/import?c=…) và mã chữ', () => {
    expect(addScan(EMPTY_CHUNKS, 'https://x.org/hoc/#/import?c=HTN1.abc_-1')).toEqual({
      kind: 'complete',
      code: 'HTN1.abc_-1',
    });
    expect(addScan(EMPTY_CHUNKS, ' HTN1.zzz ')).toEqual({ kind: 'complete', code: 'HTN1.zzz' });
  });

  it('bỏ qua QR lạ, QR hỏng; phần của lần tạo mã khác thì bắt đầu lại', () => {
    expect(addScan(EMPTY_CHUNKS, 'https://example.org')).toMatchObject({ kind: 'ignored' });
    expect(addScan(EMPTY_CHUNKS, 'HTNP:abc:7:5:xx')).toMatchObject({ kind: 'ignored' });
    const a = splitTransfer(CODE, 800);
    const b = splitTransfer(CODE.replace('AbCd', 'ZZZZ'), 800);
    const res = feed([a[0]!, a[1]!, b[0]!]);
    expect(res.at(-1)).toMatchObject({ kind: 'progress', got: 1, total: 5 });
    if (res.at(-1)!.kind === 'progress')
      expect(missingParts((res.at(-1) as { state: ChunkState }).state)).toEqual([2, 3, 4, 5]);
  });

  it('phát hiện nội dung bị sửa khi ghép', () => {
    const parts = splitTransfer(CODE, 800);
    parts[2] = parts[2]!.replace(/.$/, '~');
    expect(feed(parts).at(-1)).toMatchObject({ kind: 'ignored', state: EMPTY_CHUNKS });
  });
});
