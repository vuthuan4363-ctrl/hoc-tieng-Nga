import { beforeEach, describe, expect, it } from 'vitest';
import { bandOf, resetSpeedCache, setSpeed, slowerThan, speedFor } from '../../src/lib/audioSpeed';
import { rateOf } from '../../src/lib/audio';

const mem = new Map<string, string>();
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => void mem.set(k, v),
    removeItem: (k: string) => void mem.delete(k),
  },
});

describe('tốc độ audio', () => {
  beforeEach(() => {
    mem.clear();
    resetSpeedCache();
  });
  it('mặc định 0.75× cho A0–A1, 1× từ A2', () => {
    expect(speedFor('a0')).toBe(0.75);
    expect(speedFor('a1')).toBe(0.75);
    expect(speedFor('a2')).toBe(1);
    expect(speedFor('b1')).toBe(1);
    expect(speedFor('common')).toBe(1);
  });
  it('lựa chọn lưu riêng theo nhóm cấp và còn sau khi tải lại', () => {
    setSpeed('a1', 1);
    setSpeed('b1', 0.5);
    resetSpeedCache();
    expect(speedFor('a0')).toBe(1);
    expect(speedFor('a2')).toBe(0.5);
    expect(bandOf('a0')).toBe('basic');
    expect(bandOf('c2')).toBe('main');
  });
  it('bỏ qua giá trị hỏng trong bộ nhớ', () => {
    mem.set('htn-audio-speed', JSON.stringify({ basic: 3, main: 'x' }));
    expect(speedFor('a1')).toBe(0.75);
    expect(speedFor('b1')).toBe(1);
  });
  it('nút nghe chậm chậm hơn một nấc, thấp nhất 0.5×', () => {
    expect(slowerThan(1)).toBe(0.75);
    expect(slowerThan(0.75)).toBe(0.5);
    expect(slowerThan(0.5)).toBe(0.5);
  });
  it('trình phát dùng tốc độ theo cấp của nhóm audio hoặc của câu hỏi', () => {
    setSpeed('a2', 0.75);
    expect(rateOf({ bucket: 'b1' })).toBe(0.75);
    expect(rateOf({ bucket: 'a0' })).toBe(0.75);
    expect(rateOf({ bucket: 'common', level: 'a1' })).toBe(0.75);
  });
});
