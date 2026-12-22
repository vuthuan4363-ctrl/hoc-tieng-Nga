import { describe, expect, it } from 'vitest';
import raw1 from '../../content/a1/01-znakomstvo/unit.json';
import raw2 from '../../content/a1/02-kto-eto-chto-eto/unit.json';
import { unitSchema } from '../../content/schema';
import { buildPlaylist, gapAfter, nextIndex } from '../../src/lib/podcast';

describe('danh sách nghe liên tục', () => {
  const u1 = unitSchema.parse(raw1);
  const u2 = unitSchema.parse(raw2);

  it('hội thoại: đủ câu, đúng giọng người nói, theo thứ tự Unit', () => {
    const list = buildPlaylist([u2, u1], 'dialogue');
    expect(list).toHaveLength(u1.dialogue.lines.length + u2.dialogue.lines.length);
    expect(list[0]!.unitId).toBe(u1.id);
    const sp = new Map(u1.dialogue.speakers.map((s) => [s.id, s.voice]));
    expect(list[0]!.voice).toBe(sp.get(u1.dialogue.lines[0]!.speaker));
    expect(new Set(list.map((t) => t.id)).size).toBe(list.length);
  });

  it('từ mới: có hoặc không kèm câu ví dụ; xen kẽ đặt từ mới trước hội thoại', () => {
    const words = buildPlaylist([u1], 'vocab', { examples: false });
    expect(words.every((t) => t.kind === 'word')).toBe(true);
    expect(words).toHaveLength(u1.vocab.length);
    const withEx = buildPlaylist([u1], 'vocab', { examples: true });
    expect(withEx.length).toBe(
      u1.vocab.length + u1.vocab.reduce((a, e) => a + e.examples.length, 0),
    );
    const mixed = buildPlaylist([u1], 'mixed', { examples: false });
    expect(mixed[0]!.kind).toBe('word');
    expect(mixed.at(-1)!.kind).toBe('dialogue');
  });

  it('khoảng lặng để nhại theo và chuyển bài', () => {
    expect(gapAfter(2, false, 1)).toBe(600);
    expect(gapAfter(2, true, 1)).toBe(3000);
    expect(gapAfter(2, true, 0.75)).toBe(Math.round((2 / 0.75 + 1) * 1000));
    expect(gapAfter(20, true, 1)).toBe(8000);
    expect(gapAfter(Number.NaN, true, 1)).toBe(3000);
    expect(nextIndex(0, 3, false)).toBe(1);
    expect(nextIndex(2, 3, false)).toBeNull();
    expect(nextIndex(2, 3, true)).toBe(0);
    expect(nextIndex(0, 0, true)).toBeNull();
  });
});
