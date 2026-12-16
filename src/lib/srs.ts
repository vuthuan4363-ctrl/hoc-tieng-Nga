/**
 * Ôn tập ngắt quãng bằng FSRS (thư viện ts-fsrs, MIT).
 * Lên lịch cho thẻ từ (hai chiều), điểm ngữ pháp đã sai và bài tập đã sai.
 */
import { createEmptyCard, fsrs, generatorParameters, Rating, type Card, type Grade } from 'ts-fsrs';
import type { FsrsState, Mistake, StoredCard } from './storage/types';

export { Rating };
export type { Grade };

const scheduler = fsrs(
  generatorParameters({ enable_fuzz: true, enable_short_term: true, request_retention: 0.9 }),
);

function toCard(s: FsrsState): Card {
  return {
    ...s,
    due: new Date(s.due),
    last_review: s.last_review === null ? undefined : new Date(s.last_review),
  };
}

function fromCard(c: Card): FsrsState {
  return {
    due: c.due.getTime(),
    stability: c.stability,
    difficulty: c.difficulty,
    elapsed_days: c.elapsed_days,
    scheduled_days: c.scheduled_days,
    learning_steps: c.learning_steps,
    reps: c.reps,
    lapses: c.lapses,
    state: c.state as FsrsState['state'],
    last_review: c.last_review ? c.last_review.getTime() : null,
  };
}

export function wordCardId(entryId: string, dir: 'ru-vi' | 'vi-ru'): string {
  return `w:${entryId}:${dir}`;
}
export function grammarCardId(pointId: string): string {
  return `g:${pointId}`;
}
export function exerciseCardId(exerciseId: string): string {
  return `x:${exerciseId}`;
}

export function newCard(
  init: Pick<StoredCard, 'id' | 'kind' | 'ref' | 'unitId'> & { direction?: 'ru-vi' | 'vi-ru' },
  now: number,
): StoredCard {
  return {
    ...init,
    fsrs: fromCard(createEmptyCard(new Date(now))),
    createdAt: now,
    suspended: false,
  };
}

/** Áp dụng một lần ôn với mức đánh giá; trả về thẻ đã cập nhật. */
export function reviewCard(card: StoredCard, grade: Grade, now: number): StoredCard {
  const { card: next } = scheduler.next(toCard(card.fsrs), new Date(now), grade);
  return { ...card, fsrs: fromCard(next) };
}

/** Dự kiến khoảng cách tới lần ôn sau cho từng mức (để hiện trên nút). */
export function previewIntervals(card: StoredCard, now: number): Record<Grade, number> {
  const p = scheduler.repeat(toCard(card.fsrs), new Date(now));
  return {
    [Rating.Again]: p[Rating.Again].card.due.getTime() - now,
    [Rating.Hard]: p[Rating.Hard].card.due.getTime() - now,
    [Rating.Good]: p[Rating.Good].card.due.getTime() - now,
    [Rating.Easy]: p[Rating.Easy].card.due.getTime() - now,
  } as Record<Grade, number>;
}

export function formatInterval(ms: number): string {
  const min = Math.round(ms / 60000);
  if (min < 60) return `${Math.max(1, min)} phút`;
  const h = Math.round(min / 60);
  if (h < 24) return `${h} giờ`;
  const d = Math.round(h / 24);
  if (d < 31) return `${d} ngày`;
  const mo = Math.round(d / 30);
  if (mo < 12) return `${mo} tháng`;
  return `${(d / 365).toFixed(1)} năm`;
}

export type QueueItem =
  { kind: 'card'; card: StoredCard; reason: 'due' | 'new' } | { kind: 'mistake'; mistake: Mistake };

export interface QueueInput {
  cards: StoredCard[];
  mistakes: Mistake[];
  now: number;
  /** Số thẻ mới (chưa ôn lần nào) tối đa đưa vào hôm nay. */
  newLimit: number;
  /** Số câu sai tối đa đưa vào. */
  mistakeLimit?: number;
}

/**
 * Hàng đợi "Ôn hôm nay": thẻ đến hạn (quá hạn lâu nhất trước),
 * câu đã làm sai chưa sửa, rồi từ mới của bài vừa học (thẻ New, mới tạo nhất trước).
 * Xen kẽ câu sai vào giữa để tránh nhàm chán.
 */
export function buildTodayQueue({
  cards,
  mistakes,
  now,
  newLimit,
  mistakeLimit = 10,
}: QueueInput): QueueItem[] {
  const active = cards.filter((c) => !c.suspended);
  const due = active
    .filter((c) => c.fsrs.state !== 0 && c.fsrs.due <= now)
    .sort((a, b) => a.fsrs.due - b.fsrs.due)
    .map((card): QueueItem => ({ kind: 'card', card, reason: 'due' }));
  const fresh = active
    .filter((c) => c.fsrs.state === 0)
    .sort((a, b) => b.createdAt - a.createdAt || a.id.localeCompare(b.id))
    .slice(0, newLimit)
    .map((card): QueueItem => ({ kind: 'card', card, reason: 'new' }));
  const wrong = mistakes
    .filter((m) => !m.fixed)
    .sort((a, b) => b.lastAt - a.lastAt)
    .slice(0, mistakeLimit)
    .map((mistake): QueueItem => ({ kind: 'mistake', mistake }));

  const out: QueueItem[] = [];
  const cardsFirst = [...due, ...fresh];
  let wi = 0;
  cardsFirst.forEach((item, i) => {
    out.push(item);
    if ((i + 1) % 4 === 0 && wi < wrong.length) out.push(wrong[wi++]!);
  });
  while (wi < wrong.length) out.push(wrong[wi++]!);
  return out;
}
