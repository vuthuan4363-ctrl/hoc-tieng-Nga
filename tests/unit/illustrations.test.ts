import { describe, expect, it } from 'vitest';
import { ART_NAMES } from '../../content/schema';
import ART from '../../src/components/illustrations/scenes';
import src from '../../src/components/illustrations/scenes.tsx?raw';

describe('bộ minh hoạ SVG', () => {
  it('có đủ mọi tên trong ART_NAMES, không thừa', () => {
    expect(Object.keys(ART).sort()).toEqual([...ART_NAMES].sort());
  });

  it('mỗi hình dưới 8 KB mã nguồn và không dùng ảnh ngoài', () => {
    const parts = src.split(/\n {2}(?:\/\*\*[^\n]*\*\/\n {2})?'?[\w-]+'?: \(id\) => \(/).slice(1);
    expect(parts.length).toBe(ART_NAMES.length);
    for (const p of parts) expect(new TextEncoder().encode(p).length).toBeLessThan(8 * 1024);
    expect(src).not.toMatch(/<image|href=["']http|xlink:href/);
  });
});
