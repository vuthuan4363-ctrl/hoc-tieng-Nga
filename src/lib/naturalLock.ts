/**
 * Điều kiện mở «Nghe tốc độ tự nhiên» (DECISIONS mục 77): học xong phần «Từ mới» của Unit và mọi thẻ từ
 * mới của Unit đã được ôn ít nhất một lần. Unit đã đạt (kể cả nhờ test vượt cấp) thì mở luôn.
 * Hàm thuần để unit test.
 */
import type { StoredCard, UnitProgress } from './storage/types';

export interface NaturalLock {
  open: boolean;
  vocabDone: boolean;
  /** Số thẻ từ của Unit và số thẻ đã ôn ít nhất một lần. */
  cards: number;
  reviewed: number;
}

export function naturalLock(
  unitId: string,
  progress: Pick<UnitProgress, 'done' | 'passed' | 'skippedByTest'> | undefined,
  cards: Pick<StoredCard, 'kind' | 'unitId' | 'fsrs' | 'suspended'>[],
): NaturalLock {
  const mine = cards.filter((c) => c.kind === 'word' && c.unitId === unitId && !c.suspended);
  const reviewed = mine.filter((c) => c.fsrs.reps > 0 || c.fsrs.last_review !== null).length;
  const vocabDone = !!progress?.done.includes('vocab');
  const open =
    !!progress?.passed || !!progress?.skippedByTest || (vocabDone && reviewed === mine.length);
  return { open, vocabDone, cards: mine.length, reviewed };
}
