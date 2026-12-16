/**
 * ProgressStore lưu trong IndexedDB của trình duyệt (thư viện `idb`).
 * Không gửi dữ liệu đi đâu.
 */
import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import {
  DEFAULT_SETTINGS,
  type BackupData,
  type DayActivity,
  type Mistake,
  type ProgressStore,
  type ReviewDecision,
  type Settings,
  type StoredCard,
  type UnitProgress,
} from './types';
import { emptyPlannerState, type PlannerState } from '../planner/types';

interface HtnDB extends DBSchema {
  kv: { key: string; value: unknown };
  units: { key: string; value: UnitProgress };
  cards: { key: string; value: StoredCard; indexes: { due: number } };
  mistakes: { key: string; value: Mistake };
  activity: { key: string; value: DayActivity };
  reviews: { key: string; value: ReviewDecision };
}

export const DB_NAME = 'hoc-tieng-nga';
/** Phiên bản lược đồ IndexedDB. Tăng lên và thêm bước nâng cấp khi đổi cấu trúc. */
export const DB_VERSION = 1;

const STORES = ['kv', 'units', 'cards', 'mistakes', 'activity', 'reviews'] as const;

export class IdbProgressStore implements ProgressStore {
  private dbp: Promise<IDBPDatabase<HtnDB>>;

  constructor(name = DB_NAME) {
    this.dbp = openDB<HtnDB>(name, DB_VERSION, {
      upgrade(db, oldVersion) {
        // Các bước nâng cấp chạy tuần tự theo phiên bản.
        if (oldVersion < 1) {
          db.createObjectStore('kv');
          db.createObjectStore('units', { keyPath: 'unitId' });
          const cards = db.createObjectStore('cards', { keyPath: 'id' });
          cards.createIndex('due', 'fsrs.due');
          db.createObjectStore('mistakes', { keyPath: 'id' });
          db.createObjectStore('activity', { keyPath: 'day' });
          db.createObjectStore('reviews', { keyPath: 'id' });
        }
      },
    });
  }

  private db() {
    return this.dbp;
  }

  async getSettings(): Promise<Settings> {
    const s = (await (await this.db()).get('kv', 'settings')) as Partial<Settings> | undefined;
    return { ...DEFAULT_SETTINGS, ...(s ?? {}) };
  }
  async saveSettings(s: Settings): Promise<void> {
    await (await this.db()).put('kv', s, 'settings');
  }

  async getMeta<T>(key: string): Promise<T | undefined> {
    return (await (await this.db()).get('kv', `meta:${key}`)) as T | undefined;
  }
  async setMeta(key: string, value: unknown): Promise<void> {
    await (await this.db()).put('kv', value, `meta:${key}`);
  }

  async getUnit(unitId: string) {
    return (await this.db()).get('units', unitId);
  }
  async putUnit(u: UnitProgress) {
    await (await this.db()).put('units', u);
  }
  async listUnits() {
    return (await this.db()).getAll('units');
  }

  async getCard(id: string) {
    return (await this.db()).get('cards', id);
  }
  async putCard(c: StoredCard) {
    await (await this.db()).put('cards', c);
  }
  async putCards(cs: StoredCard[]) {
    const tx = (await this.db()).transaction('cards', 'readwrite');
    await Promise.all([...cs.map((c) => tx.store.put(c)), tx.done]);
  }
  async listCards() {
    return (await this.db()).getAll('cards');
  }
  async listDueCards(now: number) {
    const all = await (
      await this.db()
    ).getAllFromIndex('cards', 'due', IDBKeyRange.upperBound(now));
    return all.filter((c) => !c.suspended);
  }

  async getMistake(id: string) {
    return (await this.db()).get('mistakes', id);
  }
  async putMistake(m: Mistake) {
    await (await this.db()).put('mistakes', m);
  }
  async deleteMistake(id: string) {
    await (await this.db()).delete('mistakes', id);
  }
  async listMistakes() {
    return (await this.db()).getAll('mistakes');
  }

  async getActivity(day: string) {
    return (await this.db()).get('activity', day);
  }
  async putActivity(a: DayActivity) {
    await (await this.db()).put('activity', a);
  }
  async listActivity() {
    return (await this.db()).getAll('activity');
  }

  async getPlannerState(): Promise<PlannerState> {
    const s = (await (await this.db()).get('kv', 'planner')) as PlannerState | undefined;
    return s ?? emptyPlannerState();
  }
  async savePlannerState(s: PlannerState): Promise<void> {
    await (await this.db()).put('kv', s, 'planner');
  }

  async putReview(r: ReviewDecision) {
    await (await this.db()).put('reviews', r);
  }
  async listReviews() {
    return (await this.db()).getAll('reviews');
  }
  async deleteReview(id: string) {
    await (await this.db()).delete('reviews', id);
  }

  async exportAll(): Promise<BackupData> {
    const db = await this.db();
    const tx = db.transaction(STORES, 'readonly');
    const kvKeys = await tx.objectStore('kv').getAllKeys();
    const meta: Record<string, unknown> = {};
    let settings: Settings = { ...DEFAULT_SETTINGS };
    let planner: PlannerState = emptyPlannerState();
    for (const k of kvKeys) {
      const v = await tx.objectStore('kv').get(k);
      if (k === 'settings') settings = { ...DEFAULT_SETTINGS, ...(v as Partial<Settings>) };
      else if (k === 'planner') planner = v as PlannerState;
      else if (typeof k === 'string' && k.startsWith('meta:')) meta[k.slice(5)] = v;
    }
    const [units, cards, mistakes, activity, reviews] = await Promise.all([
      tx.objectStore('units').getAll(),
      tx.objectStore('cards').getAll(),
      tx.objectStore('mistakes').getAll(),
      tx.objectStore('activity').getAll(),
      tx.objectStore('reviews').getAll(),
    ]);
    await tx.done;
    return { settings, meta, units, cards, mistakes, activity, reviews, planner };
  }

  async replaceAll(data: BackupData): Promise<void> {
    const db = await this.db();
    const tx = db.transaction(STORES, 'readwrite');
    await Promise.all(STORES.map((s) => tx.objectStore(s).clear()));
    const ops: Promise<unknown>[] = [
      tx.objectStore('kv').put(data.settings, 'settings'),
      tx.objectStore('kv').put(data.planner, 'planner'),
    ];
    for (const [k, v] of Object.entries(data.meta))
      ops.push(tx.objectStore('kv').put(v, `meta:${k}`));
    for (const u of data.units) ops.push(tx.objectStore('units').put(u));
    for (const c of data.cards) ops.push(tx.objectStore('cards').put(c));
    for (const m of data.mistakes) ops.push(tx.objectStore('mistakes').put(m));
    for (const a of data.activity) ops.push(tx.objectStore('activity').put(a));
    for (const r of data.reviews) ops.push(tx.objectStore('reviews').put(r));
    await Promise.all([...ops, tx.done]);
  }

  async clearAll(): Promise<void> {
    const db = await this.db();
    const tx = db.transaction(STORES, 'readwrite');
    await Promise.all([...STORES.map((s) => tx.objectStore(s).clear()), tx.done]);
  }
}
