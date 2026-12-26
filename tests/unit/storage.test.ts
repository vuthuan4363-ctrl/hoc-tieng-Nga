import { describe, expect, it } from 'vitest';
import { IdbProgressStore } from '../../src/lib/storage/idb-store';
import { MemoryProgressStore } from '../../src/lib/storage/memory-store';
import {
  BACKUP_FORMAT,
  BACKUP_VERSION,
  BackupError,
  decodeTransfer,
  encodeTransfer,
  makeBackup,
  parseBackup,
  shouldRemindBackup,
} from '../../src/lib/storage/backup';
import type { ProgressStore } from '../../src/lib/storage/types';
import { newCard } from '../../src/lib/srs';
import { emptyPlannerState } from '../../src/lib/planner/types';

const stores: [string, () => ProgressStore][] = [
  ['memory', () => new MemoryProgressStore()],
  ['indexeddb', () => new IdbProgressStore(`test-${Math.random()}`)],
];

describe.each(stores)('ProgressStore (%s)', (_name, make) => {
  it('lưu và đọc cài đặt, meta, unit', async () => {
    const s = make();
    expect((await s.getSettings()).theme).toBe('system');
    await s.saveSettings({ ...(await s.getSettings()), theme: 'dark' });
    expect((await s.getSettings()).theme).toBe('dark');
    await s.setMeta('x', { a: 1 });
    expect(await s.getMeta('x')).toEqual({ a: 1 });
    await s.putUnit({
      unitId: 'a1-01',
      level: 'a1',
      done: ['goals'],
      practiceBest: null,
      testBest: null,
      passed: false,
      skippedByTest: false,
      startedAt: 1,
      updatedAt: 1,
    });
    expect((await s.listUnits()).length).toBe(1);
  });

  it('thẻ đến hạn', async () => {
    const s = make();
    const a = newCard({ id: 'w:a:ru-vi', kind: 'word', ref: 'a', unitId: null }, 1000);
    const b = { ...newCard({ id: 'w:b:ru-vi', kind: 'word', ref: 'b', unitId: null }, 1000) };
    b.fsrs = { ...b.fsrs, due: 5000 };
    await s.putCards([a, b]);
    expect((await s.listDueCards(2000)).map((c) => c.id)).toEqual(['w:a:ru-vi']);
    expect((await s.listDueCards(6000)).length).toBe(2);
  });

  it('xuất rồi nhập lại toàn bộ', async () => {
    const s = make();
    await s.setMeta('lastBackupAt', 123);
    await s.savePlannerState({
      ...(await s.getPlannerState()),
      history: [{ at: 1, kind: 'resumed', date: '2026-12-01' }],
    });
    await s.putActivity({
      day: '2026-12-01',
      seconds: 600,
      xp: 40,
      exercises: 4,
      reviews: 0,
      newWords: 3,
    });
    const dump = await s.exportAll();
    const t = make();
    await t.replaceAll(dump);
    expect(await t.exportAll()).toEqual(dump);
    await t.clearAll();
    expect((await t.listActivity()).length).toBe(0);
  });
});

describe('backup', () => {
  const data = {
    settings: {
      theme: 'light' as const,
      displayName: '',
      readableFont: false,
      fontScale: 1,
      dailyGoalMin: 20 as const,
      translit: true,
      showTranslation: false,
      reviewMode: 'self' as const,
      newPerDay: 15,
      motion: 'system' as const,
      feedbackSound: true,
      haptics: true,
      tapToHear: true,
      ruKeyboard: 'auto' as const,
      ruLayoutDetected: false,
      asr: false,
    },
    meta: {},
    units: [],
    cards: [newCard({ id: 'w:x:ru-vi', kind: 'word' as const, ref: 'x', unitId: 'a1-01' }, 0)],
    mistakes: [],
    activity: [],
    reviews: [],
    planner: {
      ...emptyPlannerState(),
      goal: {
        id: 'g1',
        fromLevel: 'a0' as const,
        target: { kind: 'exam' as const, exam: 'torfl-1' as const },
        deadline: { kind: 'months' as const, months: 12 as const },
        budget: { daysPerWeek: 5, minutesPerDay: 30 as const, weekdays: [] },
        priority: 'balanced' as const,
        createdAt: 0,
      },
    },
  };

  it('file sao lưu đi và về', () => {
    const file = makeBackup(data, '0.1.0', new Date(0));
    expect(file.format).toBe(BACKUP_FORMAT);
    expect(file.version).toBe(BACKUP_VERSION);
    expect(parseBackup(JSON.parse(JSON.stringify(file)))).toEqual(data);
  });

  it('từ chối file lạ và phiên bản tương lai', () => {
    expect(() => parseBackup({ hello: 1 })).toThrow(BackupError);
    expect(() =>
      parseBackup({ format: BACKUP_FORMAT, version: BACKUP_VERSION + 1, data: {} }),
    ).toThrow(/mới hơn/);
  });

  it('migration từ định dạng 0', () => {
    const old = {
      format: BACKUP_FORMAT,
      version: 0,
      data: { progress: [{ unitId: 'a1-01' }], cards: [] },
    };
    const d = parseBackup(old);
    expect(d.units).toEqual([{ unitId: 'a1-01' }]);
    expect(d.settings.theme).toBe('system');
    expect(d.planner).toEqual(emptyPlannerState());
  });

  it('từ chối dữ liệu lộ trình hỏng', () => {
    expect(() =>
      parseBackup({ format: BACKUP_FORMAT, version: 1, data: { planner: { schemaVersion: 9 } } }),
    ).toThrow(BackupError);
  });

  it('mã chuyển máy nén và giải nén', async () => {
    const code = await encodeTransfer(makeBackup(data, '0.1.0'));
    expect(code).toMatch(/^HTN2\.[A-Za-z0-9_-]+$/);
    expect(await decodeTransfer(code)).toEqual(data);
    await expect(decodeTransfer('HTN1.abc')).rejects.toThrow(BackupError);
    await expect(decodeTransfer('HTN2.abc')).rejects.toThrow(BackupError);
    await expect(decodeTransfer('xyz')).rejects.toThrow(BackupError);
  });

  it('vẫn nhập được mã chuyển máy kiểu cũ HTN1 (JSON nguyên)', async () => {
    const json = new TextEncoder().encode(JSON.stringify(makeBackup(data, '0.1.0')));
    const out = await new Response(
      new Blob([json]).stream().pipeThrough(new CompressionStream('deflate-raw')),
    ).arrayBuffer();
    let bin = '';
    for (const b of new Uint8Array(out)) bin += String.fromCharCode(b);
    const v1 = 'HTN1.' + btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    expect(await decodeTransfer(v1)).toEqual(data);
  });

  it('nhắc sao lưu khi có nhiều tiến độ', () => {
    const many = { cards: new Array(80).fill(0) as never[], units: [], activity: [] };
    expect(shouldRemindBackup({ cards: [], units: [], activity: [] }, undefined, 0)).toBe(false);
    expect(shouldRemindBackup(many, undefined, 0)).toBe(true);
    expect(shouldRemindBackup(many, 0, 1000)).toBe(false);
    expect(shouldRemindBackup(many, 0, 15 * 24 * 3600 * 1000)).toBe(true);
  });
});
