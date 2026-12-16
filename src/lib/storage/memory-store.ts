/** ProgressStore trong bộ nhớ — dùng cho test và khi trình duyệt chặn IndexedDB. */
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

const clone = <T>(v: T): T => structuredClone(v);

export class MemoryProgressStore implements ProgressStore {
  private settings: Settings = { ...DEFAULT_SETTINGS };
  private meta = new Map<string, unknown>();
  private units = new Map<string, UnitProgress>();
  private cards = new Map<string, StoredCard>();
  private mistakes = new Map<string, Mistake>();
  private activity = new Map<string, DayActivity>();
  private reviews = new Map<string, ReviewDecision>();
  private planner: PlannerState = emptyPlannerState();

  async getSettings() {
    return clone(this.settings);
  }
  async saveSettings(s: Settings) {
    this.settings = clone(s);
  }
  async getMeta<T>(key: string) {
    return clone(this.meta.get(key)) as T | undefined;
  }
  async setMeta(key: string, value: unknown) {
    this.meta.set(key, clone(value));
  }
  async getUnit(id: string) {
    return clone(this.units.get(id));
  }
  async putUnit(u: UnitProgress) {
    this.units.set(u.unitId, clone(u));
  }
  async listUnits() {
    return [...this.units.values()].map(clone);
  }
  async getCard(id: string) {
    return clone(this.cards.get(id));
  }
  async putCard(c: StoredCard) {
    this.cards.set(c.id, clone(c));
  }
  async putCards(cs: StoredCard[]) {
    for (const c of cs) this.cards.set(c.id, clone(c));
  }
  async listCards() {
    return [...this.cards.values()].map(clone);
  }
  async listDueCards(now: number) {
    return [...this.cards.values()]
      .filter((c) => !c.suspended && c.fsrs.due <= now)
      .sort((a, b) => a.fsrs.due - b.fsrs.due)
      .map(clone);
  }
  async getMistake(id: string) {
    return clone(this.mistakes.get(id));
  }
  async putMistake(m: Mistake) {
    this.mistakes.set(m.id, clone(m));
  }
  async deleteMistake(id: string) {
    this.mistakes.delete(id);
  }
  async listMistakes() {
    return [...this.mistakes.values()].map(clone);
  }
  async getActivity(day: string) {
    return clone(this.activity.get(day));
  }
  async putActivity(a: DayActivity) {
    this.activity.set(a.day, clone(a));
  }
  async listActivity() {
    return [...this.activity.values()].map(clone);
  }
  async getPlannerState() {
    return clone(this.planner);
  }
  async savePlannerState(s: PlannerState) {
    this.planner = clone(s);
  }
  async putReview(r: ReviewDecision) {
    this.reviews.set(r.id, clone(r));
  }
  async listReviews() {
    return [...this.reviews.values()].map(clone);
  }
  async deleteReview(id: string) {
    this.reviews.delete(id);
  }
  async exportAll(): Promise<BackupData> {
    return clone({
      settings: this.settings,
      meta: Object.fromEntries(this.meta),
      units: [...this.units.values()],
      cards: [...this.cards.values()],
      mistakes: [...this.mistakes.values()],
      activity: [...this.activity.values()],
      reviews: [...this.reviews.values()],
      planner: this.planner,
    });
  }
  async replaceAll(d: BackupData) {
    await this.clearAll();
    this.settings = { ...DEFAULT_SETTINGS, ...clone(d.settings) };
    for (const [k, v] of Object.entries(d.meta)) this.meta.set(k, clone(v));
    for (const u of d.units) await this.putUnit(u);
    for (const c of d.cards) await this.putCard(c);
    for (const m of d.mistakes) await this.putMistake(m);
    for (const a of d.activity) await this.putActivity(a);
    for (const r of d.reviews) await this.putReview(r);
    this.planner = clone(d.planner);
  }
  async clearAll() {
    this.settings = { ...DEFAULT_SETTINGS };
    this.meta.clear();
    this.units.clear();
    this.cards.clear();
    this.mistakes.clear();
    this.activity.clear();
    this.reviews.clear();
    this.planner = emptyPlannerState();
  }
}
