/**
 * Thư viện đọc: trạng thái từng truyện và ghi lại lần đọc.
 * Truyện mở khi Unit ghi ở `after` đã đạt (mục 4.4); truyện còn khoá vẫn «đọc trước» được,
 * giống bài test vượt cấp của Unit, để người học xếp lớp cao hơn không bị chặn.
 * Lần đọc lưu trong meta `library` của ProgressStore, nên tự có trong file sao lưu.
 */
import type { Catalog, CatalogStory } from '../../content/schema';
import { unitStatuses } from './course';
import type { ProgressStore, UnitProgress } from './storage/types';

export type StoryStatus = 'locked' | 'open' | 'read';

export interface StoryRecord {
  /** Lần đầu làm xong câu hỏi đọc hiểu (ms). */
  readAt: number;
  /** Điểm cao nhất của câu hỏi đọc hiểu (%). */
  best: number;
}
export type LibraryProgress = Record<string, StoryRecord>;

export const LIBRARY_META_KEY = 'library';

export function allStories(c: Catalog): CatalogStory[] {
  return c.levels.flatMap((l) => [...(l.stories ?? [])].sort((a, b) => a.order - b.order));
}

export function storyStatuses(
  c: Catalog,
  units: UnitProgress[],
  read: LibraryProgress,
): Map<string, StoryStatus> {
  const us = unitStatuses(c, units);
  return new Map(
    allStories(c).map((s) => [
      s.id,
      read[s.id] ? 'read' : us.get(s.after) === 'passed' ? 'open' : 'locked',
    ]),
  );
}

/** Ghi kết quả câu hỏi đọc hiểu; giữ thời điểm đọc lần đầu và điểm cao nhất. */
export function withStoryResult(
  read: LibraryProgress,
  id: string,
  percent: number,
  now: number,
): LibraryProgress {
  const prev = read[id];
  return {
    ...read,
    [id]: { readAt: prev?.readAt ?? now, best: Math.max(prev?.best ?? 0, Math.round(percent)) },
  };
}

export async function loadLibraryProgress(store: ProgressStore): Promise<LibraryProgress> {
  const v = await store.getMeta<LibraryProgress>(LIBRARY_META_KEY);
  return v && typeof v === 'object' ? v : {};
}

export async function recordStory(store: ProgressStore, id: string, percent: number) {
  const read = await loadLibraryProgress(store);
  await store.setMeta(LIBRARY_META_KEY, withStoryResult(read, id, percent, Date.now()));
}
