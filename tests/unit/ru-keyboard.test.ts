import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  autoOpens,
  hasCyrillic,
  isNativeCyrillicInput,
  layoutIsRussian,
} from '../../src/lib/ruKeyboard';
import { TRANSLIT_RULES, translit } from '../../src/lib/translit';

describe('bàn phím chữ Nga trên màn hình', () => {
  it('tự mở theo chế độ và theo việc đã nhận ra bàn phím Nga', () => {
    expect(autoOpens('auto', false)).toBe(true);
    expect(autoOpens('auto', true)).toBe(false);
    expect(autoOpens('always', true)).toBe(true);
    expect(autoOpens('button', false)).toBe(false);
  });

  it('chỉ chữ Kirin do bàn phím của máy gõ vào mới tính là «có bàn phím Nga»', () => {
    expect(hasCyrillic('привет')).toBe(true);
    expect(hasCyrillic('Ё')).toBe(true);
    expect(hasCyrillic('privet')).toBe(false);
    expect(hasCyrillic(null)).toBe(false);
    expect(isNativeCyrillicInput('insertText', 'п')).toBe(true);
    expect(isNativeCyrillicInput('insertCompositionText', 'при')).toBe(true);
    expect(isNativeCyrillicInput('insertText', 'p')).toBe(false);
    expect(isNativeCyrillicInput('deleteContentBackward', null)).toBe(false);
    // Dán chữ Kirin không chứng tỏ có bàn phím Nga.
    expect(isNativeCyrillicInput('insertFromPaste', 'кот')).toBe(false);
  });

  describe('getLayoutMap', () => {
    afterEach(() => {
      delete (navigator as unknown as { keyboard?: unknown }).keyboard;
    });
    it('phím Q ra «й» là bố cục tiếng Nga', async () => {
      Object.defineProperty(navigator, 'keyboard', {
        configurable: true,
        value: { getLayoutMap: vi.fn(async () => new Map([['KeyQ', 'й']])) },
      });
      expect(await layoutIsRussian()).toBe(true);
    });
    it('bố cục Latin hoặc trình duyệt không có API → không', async () => {
      Object.defineProperty(navigator, 'keyboard', {
        configurable: true,
        value: { getLayoutMap: vi.fn(async () => new Map([['KeyQ', 'q']])) },
      });
      expect(await layoutIsRussian()).toBe(false);
      delete (navigator as unknown as { keyboard?: unknown }).keyboard;
      expect(await layoutIsRussian()).toBe(false);
    });
  });

  it('bảng quy tắc phiên âm khớp với bộ chuyển thật', () => {
    for (const [lat, cyr] of TRANSLIT_RULES) {
      for (const variant of lat.split(', ')) expect(translit(variant)).toBe(cyr);
    }
    expect(new Set(TRANSLIT_RULES.map(([, c]) => c)).size).toBe(33);
  });
});
