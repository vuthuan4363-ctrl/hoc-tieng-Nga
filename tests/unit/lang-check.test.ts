import { describe, expect, it } from 'vitest';
import w10 from 'wordlist-english/english-words-10.json';
import w20 from 'wordlist-english/english-words-20.json';
import w35 from 'wordlist-english/english-words-35.json';
import { vi } from '../../src/lib/i18n/vi';
import { englishIn, isEnglishWord, isVietnameseSyllable } from '../../src/lib/lang-check';

const E = new Set([...w10, ...w20, ...w35].map((w) => w.toLowerCase()));

describe('phát hiện chữ tiếng Anh trên giao diện tiếng Việt', () => {
  it('bắt nhãn chủ điểm tiếng Anh và chuỗi lỗi lập trình', () => {
    expect(englishIn('Chủ điểm: alphabet, city', E)).toEqual(['alphabet', 'city']);
    expect(englishIn('Loading…', E)).toEqual(['Loading']);
    expect(englishIn('Điểm: undefined', E)).toEqual(['undefined']);
    expect(englishIn('[object Object]', E)).toEqual(['[object Object]']);
  });

  it('không bắt nhầm tiếng Việt không dấu, chuyển tự, từ mượn, IPA và ví dụ «trong tiếng Anh»', () => {
    for (const w of ['con', 'ban', 'tin', 'an', 'nguyen', 'khuya', 'nghieng', 'quy'])
      expect(isVietnameseSyllable(w)).toBe(true);
    expect(isEnglishWord('con', E)).toBe(false);
    expect(englishIn('Chủ điểm: bảng chữ cái, thành phố', E)).toEqual([]);
    expect(englishIn('kuda — đi đâu; privet — xin chào', E)).toEqual([]);
    expect(englishIn('Ăn pizza, nghe radio, lướt internet', E)).toEqual([]);
    expect(englishIn('Đúng: [most].', E)).toEqual([]);
    expect(
      englishIn('như «l» trong tiếng Anh «ball»; như «ts» trong từ tiếng Anh cats', E),
    ).toEqual([]);
    expect(englishIn('Unit 5 · A1 · XP · IPA', E)).toEqual([]);
    expect(englishIn('Silero (github.com/snakers4/silero-models), qrcode-generator', E)).toEqual(
      [],
    );
  });
});

describe('bộ chuỗi giao diện tiếng Việt (i18n)', () => {
  it('không có chữ tiếng Anh', () => {
    const found: string[] = [];
    const walk = (v: unknown, path: string) => {
      if (typeof v === 'string') {
        const hits = englishIn(v.replace(/\{\w+\}/g, ' '), E);
        if (hits.length) found.push(`${path}: ${hits.join(', ')}`);
      } else if (v && typeof v === 'object')
        for (const [k, x] of Object.entries(v)) walk(x, path ? `${path}.${k}` : k);
    };
    walk(vi, '');
    expect(found).toEqual([]);
  });
});
