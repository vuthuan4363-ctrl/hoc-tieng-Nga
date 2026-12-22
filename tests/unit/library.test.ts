import { describe, expect, it } from 'vitest';
import type { Catalog, CatalogStory } from '../../content/schema';
import {
  LIBRARY_META_KEY,
  allStories,
  loadLibraryProgress,
  recordStory,
  storyStatuses,
  withStoryResult,
} from '../../src/lib/library';
import type { ProgressStore, UnitProgress } from '../../src/lib/storage/types';

const unit = (id: string, order: number) => ({
  id,
  level: 'a1' as const,
  order,
  topics: [],
  art: 'dome' as const,
  titleRu: id,
  titleVi: id,
  minutes: 30,
  vocabCount: 10,
  exerciseCount: 20,
});
const story = (id: string, order: number, after: string): CatalogStory => ({
  id,
  level: 'a1',
  order,
  titleRu: id,
  titleVi: id,
  summary: '',
  after,
  minutes: 5,
  words: 100,
  source: 'self',
});
const catalog: Catalog = {
  version: 't',
  builtAt: '',
  files: {},
  humanAudio: [],
  levelHours: {
    version: 1,
    estimate: true,
    multiplier: 1,
    sources: ['nguồn thử nghiệm cho unit test'],
    method: 'giá trị giả lập cho unit test',
    hours: { a0: 1, a1: 1, a2: 1, b1: 1, b2: 1, c1: 1, c2: 1 },
  },
  levels: [
    { id: 'a0', title: 'A0', exam: '', canDo: '', vocabTarget: 150, unitsPlanned: 0, units: [] },
    {
      id: 'a1',
      title: 'A1',
      exam: '',
      canDo: '',
      vocabTarget: 780,
      unitsPlanned: 2,
      units: [unit('a1-01', 1), unit('a1-02', 2)],
      // Thứ tự trong file không quan trọng: sắp theo `order`.
      stories: [story('lib-b', 2, 'a1-02'), story('lib-a', 1, 'a1-01')],
    },
  ],
};
const passed = (unitId: string): UnitProgress => ({
  unitId,
  level: 'a1',
  done: [],
  practiceBest: null,
  testBest: 90,
  passed: true,
  skippedByTest: false,
  startedAt: 0,
  updatedAt: 0,
});

describe('thư viện đọc', () => {
  it('liệt kê truyện theo cấp rồi theo thứ tự; catalog cũ không có stories vẫn chạy', () => {
    expect(allStories(catalog).map((s) => s.id)).toEqual(['lib-a', 'lib-b']);
    const old: Catalog = { ...catalog, levels: [{ ...catalog.levels[1]!, stories: undefined }] };
    expect(allStories(old)).toEqual([]);
  });

  it('truyện mở khi Unit `after` đã đạt; đã làm câu hỏi thì là «đã đọc»', () => {
    expect([...storyStatuses(catalog, [], {})]).toEqual([
      ['lib-a', 'locked'],
      ['lib-b', 'locked'],
    ]);
    expect(storyStatuses(catalog, [passed('a1-01')], {}).get('lib-a')).toBe('open');
    expect(storyStatuses(catalog, [passed('a1-01')], {}).get('lib-b')).toBe('locked');
    // Đã đọc trước khi mở (đọc trước): vẫn tính là đã đọc.
    expect(storyStatuses(catalog, [], { 'lib-b': { readAt: 1, best: 60 } }).get('lib-b')).toBe(
      'read',
    );
  });

  it('giữ thời điểm đọc lần đầu và điểm cao nhất', () => {
    let r = withStoryResult({}, 'lib-a', 60, 100);
    r = withStoryResult(r, 'lib-a', 40, 200);
    expect(r['lib-a']).toEqual({ readAt: 100, best: 60 });
    r = withStoryResult(r, 'lib-a', 99.6, 300);
    expect(r['lib-a']).toEqual({ readAt: 100, best: 100 });
  });

  it('ghi vào meta của ProgressStore (nằm trong file sao lưu)', async () => {
    const meta = new Map<string, unknown>();
    const store = {
      getMeta: (k: string) => Promise.resolve(meta.get(k)),
      setMeta: (k: string, v: unknown) => {
        meta.set(k, v);
        return Promise.resolve();
      },
    } as unknown as ProgressStore;
    expect(await loadLibraryProgress(store)).toEqual({});
    await recordStory(store, 'lib-a', 80);
    expect((meta.get(LIBRARY_META_KEY) as Record<string, { best: number }>)['lib-a']?.best).toBe(
      80,
    );
    meta.set(LIBRARY_META_KEY, 'hỏng');
    expect(await loadLibraryProgress(store)).toEqual({});
  });
});
