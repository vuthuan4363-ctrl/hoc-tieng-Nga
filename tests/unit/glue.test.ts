import { describe, expect, it } from 'vitest';
import { bindShort, glue } from '../../src/lib/glue';
import { tokenize } from '../../src/lib/russian';

describe('glue', () => {
  it('gắn dấu chấm phía sau và ngoặc phía trước vào từ tiếng Nga', () => {
    const toks = tokenize('ска́зки (số nhiều) → о них. Rồi (сейча́с) xong');
    const g = glue(toks);
    const ru = toks
      .map((t, i) => (t.ru ? `${g[i]!.before}${t.text}${g[i]!.after}` : null))
      .filter(Boolean);
    expect(ru).toEqual(['ска́зки', 'о', 'них.', '(сейча́с)']);
    // Phần chữ thường không mất ký tự nào.
    const joined = toks
      .map((t, i) => (t.ru ? `${g[i]!.before}${t.text}${g[i]!.after}` : g[i]!.text))
      .join('');
    expect(joined).toBe('ска́зки (số nhiều) → о них. Rồi (сейча́с) xong');
  });

  it('không gắn gì khi có khoảng trắng', () => {
    const toks = tokenize('Я иду́ в парк');
    expect(glue(toks).every((x) => !x.before && !x.after)).toBe(true);
  });
});

describe('bindShort', () => {
  it('gói từ ngắn (một, hai chữ) cùng từ tiếng Nga phía sau', () => {
    const toks = tokenize('По́езд идёт в Петербу́рг и в Москву́, на вокза́ле, а xong');
    const groups = bindShort(toks).map(([a, b]) =>
      toks
        .slice(a, b + 1)
        .map((t) => t.text)
        .join(''),
    );
    expect(groups).toContain('в Петербу́рг');
    expect(groups).toContain('и в Москву́');
    expect(groups).toContain('на вокза́ле');
    // «а» đứng trước chữ Latin: không gói.
    expect(groups).toContain('а');
    expect(groups.join('')).toBe('По́езд идёт в Петербу́рг и в Москву́, на вокза́ле, а xong');
  });

  it('bỏ qua dấu trọng âm khi đếm chữ', () => {
    const toks = tokenize('о́ нём');
    expect(bindShort(toks)).toEqual([[0, 2]]);
  });
});
