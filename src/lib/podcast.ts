/**
 * Chế độ nghe liên tục («podcast»): danh sách phát từ các Unit đã học.
 * Hàm thuần, không phụ thuộc giao diện. Chỉ phát file audio đóng gói sẵn; câu thiếu file thì bỏ qua
 * (không lùi về Web Speech vì giọng trình duyệt không ổn định khi chạy nền).
 */
import type { Unit } from '../../content/schema';

export type PodcastMode = 'dialogue' | 'vocab' | 'mixed';

export interface Track {
  /** Khoá ổn định trong danh sách (để đánh dấu câu đang phát). */
  id: string;
  unitId: string;
  unitTitle: string;
  kind: 'dialogue' | 'word' | 'example';
  ru: string;
  vi: string;
  voice?: string;
  bucket: string;
}

function dialogueTracks(u: Unit): Track[] {
  const voices = new Map(u.dialogue.speakers.map((s) => [s.id, s.voice]));
  return u.dialogue.lines.map((l, i) => ({
    id: `${u.id}.d${i}`,
    unitId: u.id,
    unitTitle: u.titleVi,
    kind: 'dialogue',
    ru: l.ru,
    vi: l.vi,
    voice: voices.get(l.speaker),
    bucket: u.level,
  }));
}

function vocabTracks(u: Unit, withExamples: boolean): Track[] {
  const out: Track[] = [];
  for (const e of u.vocab) {
    out.push({
      id: `${u.id}.v.${e.id}`,
      unitId: u.id,
      unitTitle: u.titleVi,
      kind: 'word',
      ru: e.ru,
      vi: e.vi.join('; '),
      voice: e.voice,
      bucket: u.level,
    });
    if (withExamples)
      e.examples.forEach((x, i) =>
        out.push({
          id: `${u.id}.v.${e.id}.x${i}`,
          unitId: u.id,
          unitTitle: u.titleVi,
          kind: 'example',
          ru: x.ru,
          vi: x.vi,
          voice: e.voice,
          bucket: u.level,
        }),
      );
  }
  return out;
}

/** Danh sách phát theo thứ tự Unit; chế độ «xen kẽ» đặt từ mới trước hội thoại của từng Unit. */
export function buildPlaylist(
  units: Unit[],
  mode: PodcastMode,
  opts: { examples: boolean } = { examples: true },
): Track[] {
  const sorted = [...units].sort((a, b) => a.level.localeCompare(b.level) || a.order - b.order);
  return sorted.flatMap((u) =>
    mode === 'dialogue'
      ? dialogueTracks(u)
      : mode === 'vocab'
        ? vocabTracks(u, opts.examples)
        : [...vocabTracks(u, opts.examples), ...dialogueTracks(u)],
  );
}

/**
 * Khoảng lặng sau mỗi câu (mili giây). Chế độ nhại theo: lặng bằng độ dài câu cộng 1 giây,
 * đủ để người nghe nói lại; tối đa 8 giây.
 */
export function gapAfter(durationSec: number, shadow: boolean, rate: number): number {
  if (!shadow) return 600;
  const spoken = (Number.isFinite(durationSec) ? durationSec : 2) / rate;
  return Math.round(Math.min(8, spoken + 1) * 1000);
}

/** Chỉ số bài kế tiếp; hết danh sách thì quay lại đầu nếu bật lặp, không thì null. */
export function nextIndex(i: number, length: number, loop: boolean): number | null {
  if (length === 0) return null;
  if (i + 1 < length) return i + 1;
  return loop ? 0 : null;
}
