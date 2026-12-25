import { describe, expect, it } from 'vitest';
import { ART_NAMES } from '../../content/schema';
import { visibleBand } from '../../src/components/illustrationBand';
import ART, { FOCUS } from '../../src/components/illustrations/scenes';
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

  it('mỗi hình có vùng chính hợp lệ, vừa với khung thấp nhất (343 × 150)', () => {
    expect(Object.keys(FOCUS).sort()).toEqual([...ART_NAMES].sort());
    for (const [name, [a, b]] of Object.entries(FOCUS)) {
      expect(a, name).toBeGreaterThanOrEqual(0);
      expect(b, name).toBeLessThanOrEqual(320);
      expect(b - a, name).toBeGreaterThan(40);
      const band = visibleBand(343, 150, [a, b]);
      expect(band.y, name).toBeLessThanOrEqual(a);
      expect(band.y + band.h, name).toBeGreaterThanOrEqual(b);
    }
  });
});

describe('visibleBand', () => {
  it('khung cùng tỉ lệ 400 × 320 thì thấy trọn hình', () => {
    expect(visibleBand(220, 176, [100, 200])).toEqual({ y: 0, h: 320 });
  });
  it('khung dẹt: dải nhìn thấy dời theo vùng chính nhưng không lộ ra ngoài hình', () => {
    const top = visibleBand(400, 160, [0, 100]);
    expect(top).toEqual({ y: 0, h: 160 });
    const bottom = visibleBand(400, 160, [250, 320]);
    expect(bottom).toEqual({ y: 160, h: 160 });
    const mid = visibleBand(400, 100, [100, 200]);
    expect(mid).toEqual({ y: 100, h: 100 });
  });
  it('khung cao hơn tỉ lệ hình: giữ trọn chiều cao', () => {
    expect(visibleBand(200, 400, [50, 100])).toEqual({ y: 0, h: 320 });
  });
});
