import { describe, expect, it } from 'vitest';
import { translit, translitStep } from '../../src/lib/translit';

describe('translit', () => {
  it('chữ đơn', () => {
    expect(translit('privet')).toBe('привет');
    expect(translit('da')).toBe('да');
  });
  it('tổ hợp nhiều chữ', () => {
    expect(translit('zhurnal')).toBe('журнал');
    expect(translit('shkola')).toBe('школа');
    expect(translit('chto')).toBe('что');
    expect(translit('shchi')).toBe('щи');
    expect(translit('khorosho')).toBe('хорошо');
    expect(translit('yolka')).toBe('ёлка');
    expect(translit('yubka')).toBe('юбка');
    expect(translit('ya')).toBe('я');
    expect(translit('my')).toBe('мы');
    expect(translit("e'to")).toBe('это');
    expect(translit("den'")).toBe('день');
    expect(translit("pod''ezd")).toBe('подъезд');
    expect(translit('moj')).toBe('мой');
  });
  it('giữ chữ hoa', () => {
    expect(translit('Moskva')).toBe('Москва');
    expect(translit('Zhenya')).toBe('Женя');
  });
  it('giữ nguyên ký tự khác', () => {
    expect(translit('Da, 2 raza!')).toBe('Да, 2 раза!');
    expect(translitStep('при', 'в')).toBe('прив');
  });
});
