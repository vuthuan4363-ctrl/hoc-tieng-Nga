import { describe, expect, it } from 'vitest';
import {
  countVowels,
  lookupKey,
  missingStress,
  placeStress,
  ruWords,
  stressedVowelIndex,
  stripStress,
  tokenize,
} from '../../src/lib/russian';

describe('russian', () => {
  it('đếm nguyên âm, bỏ dấu trọng âm', () => {
    expect(countVowels('здра́вствуйте')).toBe(3);
    expect(stripStress('студе́нт')).toBe('студент');
    // Không làm mất dấu sắc / huyền của tiếng Việt đứng cùng chuỗi.
    expect(stripStress('ма́ма — mẹ, па́па — bố, дом — nhà')).toBe('мама — mẹ, папа — bố, дом — nhà');
  });

  it('xác định nguyên âm được nhấn', () => {
    expect(stressedVowelIndex('студе́нт')).toBe(1);
    expect(stressedVowelIndex('хорошо́')).toBe(2);
    expect(stressedVowelIndex('всё')).toBe(0);
    expect(stressedVowelIndex('ещё')).toBe(1);
    expect(stressedVowelIndex('дом')).toBe(0);
    expect(stressedVowelIndex('студент')).toBeNull();
  });

  it('phát hiện thiếu trọng âm', () => {
    expect(missingStress('студент')).toBe(true);
    expect(missingStress('студе́нт')).toBe(false);
    expect(missingStress('ещё')).toBe(false);
    expect(missingStress('кто')).toBe(false);
  });

  it('đặt trọng âm', () => {
    expect(placeStress('хорошо', 2)).toBe('хорошо́');
    expect(placeStress('за́мок', 1)).toBe('замо́к');
  });

  it('tách từ trong văn bản lẫn tiếng Việt', () => {
    const t = tokenize('Từ «студе́нт» nghĩa là sinh viên, còn кто-то?');
    expect(t.filter((x) => x.ru).map((x) => x.text)).toEqual(['студе́нт', 'кто-то']);
    expect(t.map((x) => x.text).join('')).toBe('Từ «студе́нт» nghĩa là sinh viên, còn кто-то?');
    expect(ruWords('Меня́ зову́т Минь.')).toEqual(['Меня́', 'зову́т', 'Минь']);
  });

  it('khoá tra cứu bỏ trọng âm, gộp ё', () => {
    expect(lookupKey('Всё')).toBe('все');
    expect(lookupKey('Студе́нта')).toBe('студента');
  });
});

describe('tokenize — phiên âm và mảnh từ', () => {
  it('bỏ qua phiên âm trong ngoặc vuông và mảnh từ có gạch nối', () => {
    const t = tokenize('хорошо́ [хъраша́], thêm -ка, cụm здр- và кто-то');
    expect(t.filter((x) => x.ru).map((x) => x.text)).toEqual(['хорошо́', 'кто-то']);
    expect(t.map((x) => x.text).join('')).toBe('хорошо́ [хъраша́], thêm -ка, cụm здр- và кто-то');
  });
});
