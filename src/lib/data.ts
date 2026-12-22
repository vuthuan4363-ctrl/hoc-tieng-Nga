/**
 * Tải dữ liệu nội dung đã biên dịch (public/data) — cùng origin, cache trong bộ nhớ.
 * Service worker cache các file này theo từng cấp để học offline.
 */
import type {
  AudioIndexGroup,
  Catalog,
  DemoFile,
  DictEntry,
  ExamFile,
  Exercise,
  Level,
  MorphParse,
  MorphTable,
  PlacementItem,
  ReferenceFile,
  ReviewItem,
  Unit,
} from '../../content/schema';
import { lookupKey } from './russian';

const BASE = import.meta.env.BASE_URL;
const memo = new Map<string, Promise<unknown>>();

export function dataUrl(rel: string): string {
  return `${BASE}${rel}`;
}

async function getJson<T>(rel: string): Promise<T> {
  let p = memo.get(rel) as Promise<T> | undefined;
  if (!p) {
    p = fetch(dataUrl(rel)).then((r) => {
      if (!r.ok) throw new Error(`${r.status} ${rel}`);
      return r.json() as Promise<T>;
    });
    memo.set(rel, p);
    p.catch(() => memo.delete(rel));
  }
  return p;
}

export const loadCatalog = () => getJson<Catalog>('data/catalog.json');
export const loadUnit = (level: Level, id: string) => getJson<Unit>(`data/${level}/${id}.json`);
export const loadReference = (level: Level) =>
  getJson<ReferenceFile>(`data/${level}/reference.json`);
export const loadDemo = () => getJson<DemoFile>('data/common/demo.json');
export const loadReviewIndex = () => getJson<ReviewItem[]>('data/common/review-index.json');
export const loadAudioIndex = () => getJson<AudioIndexGroup[]>('data/common/audio-index.json');
export const loadExam = (level: Level) => getJson<ExamFile>(`data/${level}/exam.json`);
export const loadPlacementBank = () => getJson<PlacementItem[]>('data/common/placement.json');

export function levelOfUnit(unitId: string): Level {
  return unitId.split('-')[0] as Level;
}

/** Cấp có file `name` trong danh mục. */
function levelsWith(c: Catalog, name: string): Level[] {
  return (Object.keys(c.files) as Level[]).filter((L) => c.files[L]?.includes(`data/${L}/${name}`));
}

export interface Lexicon {
  entries: Map<string, DictEntry>;
  all: DictEntry[];
  morph: Map<string, MorphParse[]>;
}

let lexiconP: Promise<Lexicon> | null = null;
let partialLexicon = false;

/**
 * Từ điển + bảng dạng từ của mọi cấp hiện có.
 * Khi offline mà mới tải một vài cấp, vẫn dùng được phần đã có; lần gọi sau sẽ thử tải lại phần thiếu.
 */
export function loadLexicon(): Promise<Lexicon> {
  lexiconP ??= (async () => {
    const c = await loadCatalog();
    const settle = <T>(ps: Promise<T>[]) => Promise.allSettled(ps);
    const [dictR, morphR] = await Promise.all([
      settle(levelsWith(c, 'dict.json').map((L) => getJson<DictEntry[]>(`data/${L}/dict.json`))),
      settle(levelsWith(c, 'morph.json').map((L) => getJson<MorphTable>(`data/${L}/morph.json`))),
    ]);
    const ok = <T>(rs: PromiseSettledResult<T>[]) =>
      rs.flatMap((r) => (r.status === 'fulfilled' ? [r.value] : []));
    const dicts = ok(dictR);
    const morphs = ok(morphR);
    if (!dicts.length) throw new Error('Không tải được từ điển');
    if (dicts.length < dictR.length || morphs.length < morphR.length) partialLexicon = true;
    const all = dicts.flat();
    const entries = new Map(all.map((e) => [e.id, e]));
    const morph = new Map<string, MorphParse[]>();
    for (const t of morphs)
      for (const [k, v] of Object.entries(t)) if (!morph.has(k)) morph.set(k, v);
    return { entries, all, morph };
  })();
  const p = lexiconP;
  p.then(
    () => {
      // Thiếu cấp nào thì lần sau tải lại (ví dụ khi có mạng trở lại).
      if (partialLexicon && lexiconP === p) {
        partialLexicon = false;
        lexiconP = null;
      }
    },
    () => {
      if (lexiconP === p) lexiconP = null;
    },
  );
  return p;
}

export interface WordLookup {
  word: string;
  /** Các cách phân tích kèm mục từ điển (nếu có). */
  parses: { parse: MorphParse; entry: DictEntry | null }[];
  /** Mục từ điển chính (cách phân tích đầu tiên có mục từ). */
  main: DictEntry | null;
  /** Cụm từ trong từ điển có chứa từ này. */
  phrases: DictEntry[];
}

export function lookupWord(lex: Lexicon, word: string): WordLookup {
  const k = lookupKey(word);
  const parses = (lex.morph.get(k) ?? []).map((parse) => ({
    parse,
    entry: parse.entry ? (lex.entries.get(parse.entry) ?? null) : null,
  }));
  let main = parses.find((p) => p.entry)?.entry ?? null;
  if (!main) main = lex.all.find((e) => e.keys.includes(k)) ?? null;
  const phrases = lex.all.filter(
    (e) => e.pos === 'phrase' && e.id !== main?.id && lookupKey(e.ru).split(' ').includes(k),
  );
  return { word, parses, main, phrases };
}

/** Tải trước toàn bộ file của một cấp vào cache để học offline. */
export async function downloadLevel(
  level: Level,
  onProgress?: (done: number, total: number) => void,
) {
  const c = await loadCatalog();
  const files = c.files[level] ?? [];
  if (!('caches' in window)) throw new Error('Trình duyệt không hỗ trợ lưu offline.');
  const cache = await caches.open(`level-${level}`);
  let done = 0;
  for (const f of files) {
    const url = dataUrl(f);
    if (!(await cache.match(url))) {
      const r = await fetch(url);
      if (r.ok) await cache.put(url, r);
    }
    onProgress?.(++done, files.length);
  }
  return files.length;
}

export async function isLevelCached(level: Level): Promise<boolean> {
  if (!('caches' in window)) return false;
  const c = await loadCatalog();
  const files = c.files[level] ?? [];
  if (!files.length) return false;
  const cache = await caches.open(`level-${level}`);
  for (const f of files) if (!(await cache.match(dataUrl(f)))) return false;
  return true;
}

/** Tìm lại một bài tập theo id (dùng cho Sổ lỗi sai và thẻ ôn bài tập). */
export async function findExercise(id: string, unitId: string | null): Promise<Exercise | null> {
  if (unitId) {
    const u = await loadUnit(levelOfUnit(unitId), unitId);
    const all = [
      ...u.practice,
      ...u.listening.exercises,
      ...u.writing.exercises,
      ...u.summary.test,
    ];
    const hit = all.find((e) => e.id === id);
    if (hit) return hit;
  }
  const demo = await loadDemo();
  return demo.exercises.find((e) => e.id === id) ?? null;
}

/** Điểm ngữ pháp theo id (ví dụ "a1-01.g.zero-copula") kèm các bài tập luyện điểm đó. */
export async function findGrammarPoint(
  pointId: string,
): Promise<{ unit: Unit; point: Unit['grammar'][number]; exercises: Exercise[] } | null> {
  const unitId = pointId.split('.')[0] ?? '';
  try {
    const unit = await loadUnit(levelOfUnit(unitId), unitId);
    const point = unit.grammar.find((g) => g.id === pointId);
    if (!point) return null;
    const exercises = [...unit.practice, ...unit.summary.test].filter(
      (e) => e.grammarPoint === pointId,
    );
    return { unit, point, exercises };
  } catch {
    return null;
  }
}
