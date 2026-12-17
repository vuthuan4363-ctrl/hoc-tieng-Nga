import { describe, expect, it } from 'vitest';
import { toSileroText } from '../../scripts/lib/silero-text';

describe('toSileroText', () => {
  it('đổi U+0301 thành + đứng trước nguyên âm nhấn', () => {
    expect(toSileroText('Моя́ семья́')).toBe('Мо+я семь+я');
    expect(toSileroText('А́нна, до́брый ве́чер!')).toBe('+Анна, д+обрый в+ечер!');
  });

  it('giữ nguyên ё và đánh + trước ё khi từ không có dấu', () => {
    expect(toSileroText('Э́то её брат.')).toBe('+Это е+ё бр+ат.');
    expect(toSileroText('ёлка')).toBe('+ёлка');
    expect(toSileroText('мёд')).toBe('м+ёд');
  });

  it('đánh + cho từ một âm tiết, trừ hư từ không nhấn', () => {
    expect(toSileroText('Я в до́ме и он на ку́хне.')).toBe('+Я в д+оме и +он на к+ухне.');
    expect(toSileroText('Не зна́ю.')).toBe('Не зн+аю.');
  });

  it('giữ nguyên từ không có nguyên âm và phần đuôi -нибудь', () => {
    expect(toSileroText('кто́-нибудь')).toBe('кт+о-нибудь');
    expect(toSileroText('с дру́гом')).toBe('с др+угом');
  });

  it('không đụng tới chữ Latin, số và dấu câu', () => {
    expect(toSileroText('Ко́фе — 200 рубле́й?')).toBe('К+офе — 200 рубл+ей?');
  });
});
