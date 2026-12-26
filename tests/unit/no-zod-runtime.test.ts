/**
 * Mã chạy trong trình duyệt (src/) chỉ được `import type` từ content/schema (Zod chỉ dùng lúc build);
 * giá trị dùng lúc chạy lấy từ content/schema/constants. Lần trước, vài import giá trị đã kéo cả Zod
 * (≈ 98 KB) vào trang bài học và làm điểm Lighthouse tụt dưới 90.
 */
import { describe, expect, it } from 'vitest';
import constants from '../../content/schema/constants.ts?raw';

const files = import.meta.glob('../../src/**/*.{ts,tsx}', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

describe('không có Zod trong mã chạy', () => {
  it('src/ chỉ import type từ content/schema (giá trị từ content/schema/constants)', () => {
    const bad: string[] = [];
    for (const [path, src] of Object.entries(files)) {
      for (const m of src.matchAll(/^import\s+(type\s+)?([^;]*?)\s+from\s+'([^']+)';/gms)) {
        const from = m[3]!;
        if (!/content\/schema(\/index)?$/.test(from)) continue;
        const onlyTypes =
          !!m[1] ||
          (m[2]!.startsWith('{') &&
            m[2]!
              .replace(/[{}]/g, '')
              .split(',')
              .map((x) => x.trim())
              .filter(Boolean)
              .every((x) => x.startsWith('type ')));
        if (!onlyTypes) bad.push(`${path}: ${m[0].replace(/\s+/g, ' ')}`);
      }
      if (/from '(zod|zod\/[^']*)'/.test(src)) bad.push(`${path}: import zod`);
    }
    expect(bad).toEqual([]);
  });
  it('content/schema/constants không phụ thuộc Zod hay ./index', () => {
    expect(constants).not.toMatch(/from '(zod|\.\/index|\.)'/);
  });
});
