/**
 * DESIGN.md mục 2.1: mọi cặp chữ/nền chính phải đạt WCAG AA (≥ 4.5:1 chữ thường,
 * ≥ 3:1 thành phần giao diện). Đọc thẳng src/styles/tokens.css để không lệch với CSS thật.
 */
import { describe, expect, it } from 'vitest';
import css from '../../src/styles/tokens.css?raw';

function block(selector: string): Record<string, string> {
  const i = css.indexOf(selector);
  if (i < 0) throw new Error(`Không thấy ${selector}`);
  const start = css.indexOf('{', i);
  const end = css.indexOf('}', start);
  const out: Record<string, string> = {};
  for (const m of css.slice(start + 1, end).matchAll(/--([a-z0-9-]+):\s*(#[0-9a-f]{6})\s*;/gi))
    out[m[1]!] = m[2]!.toLowerCase();
  return out;
}

const light = block(':root {');
const darkSystem = block(":root:not([data-theme='light'])");
const darkChosen = block(":root[data-theme='dark']");
const dark = { ...light, ...darkChosen };

function lum(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string): number {
  const [x, y] = [lum(a), lum(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** [chữ, nền, ngưỡng] */
const PAIRS: [string, string, number][] = [
  ['ink', 'bg', 4.5],
  ['ink', 'card', 4.5],
  ['mute', 'bg', 4.5],
  ['mute', 'card', 4.5],
  ['pri', 'bg', 4.5],
  ['pri', 'card', 4.5],
  ['pri', 'pri-soft', 4.5],
  ['ink', 'pri-soft', 4.5],
  ['on-pri', 'pri', 4.5],
  ['ok', 'card', 4.5],
  ['ok', 'ok-soft', 4.5],
  ['ink', 'ok-soft', 4.5],
  ['on-ok', 'ok', 4.5],
  ['bad', 'card', 4.5],
  ['bad', 'bad-soft', 4.5],
  ['ink', 'bad-soft', 4.5],
  ['red-ink', 'card', 4.5],
  ['red-ink', 'bg', 4.5],
  ['ink', 'gold-soft', 4.5],
  ['gold-ink', 'card', 4.5],
  ['gold-ink', 'gold-soft', 4.5],
  ['hero-ink', 'hero', 4.5],
  ['pop-ink', 'pop', 4.5],
  ['pop-mute', 'pop', 4.5],
  ['pop-ink', 'pop-bg', 4.5],
  ['pop-mute', 'pop-bg', 4.5],
  ['pop-pri', 'pop', 4.5],
  ['pop-pri', 'pop-pri-soft', 4.5],
  ['pop-on-pri', 'pop-pri', 4.5],
  // Màu nhấn theo cấp: chữ trên thẻ, chữ trên nền nhạt của cấp, chữ trắng/đen trên màu nhấn.
  ...(['a0', 'a1', 'a2', 'b1', 'b2', 'c1', 'c2'] as const).flatMap(
    (l): [string, string, number][] => [
      [`lvl-${l}`, 'card', 4.5],
      [`lvl-${l}`, 'bg', 4.5],
      [`lvl-${l}`, `lvl-${l}-soft`, 4.5],
      ['ink', `lvl-${l}-soft`, 4.5],
      ['on-lvl', `lvl-${l}`, 4.5],
    ],
  ),
  // Thành phần giao diện (viền ô đang chọn, vòng focus): ≥ 3:1.
  ['pri', 'card', 3],
  ['ok', 'card', 3],
  ['bad', 'card', 3],
];

describe('design tokens', () => {
  it('bảng màu tối theo hệ thống và theo lựa chọn giống hệt nhau', () => {
    expect(darkSystem).toEqual(darkChosen);
  });

  for (const [mode, pal] of [
    ['sáng', light],
    ['tối', dark],
  ] as const)
    for (const [fg, bg, min] of PAIRS)
      it(`${mode}: --${fg} trên --${bg} ≥ ${min}:1`, () => {
        expect(pal[fg], `thiếu --${fg}`).toBeDefined();
        expect(pal[bg], `thiếu --${bg}`).toBeDefined();
        expect(contrast(pal[fg]!, pal[bg]!)).toBeGreaterThanOrEqual(min);
      });
});
