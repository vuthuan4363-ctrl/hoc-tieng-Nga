/**
 * Tải dữ liệu nội dung đã biên dịch (public/data) — cùng origin, cache trong bộ nhớ.
 * Service worker cache các file này theo từng cấp để học offline.
 */
import { naturalExercises } from './natural';
import type {
  AudioCredit,
  AudioIndexGroup,
  Catalog,
  CatalogStory,
  DemoFile,
  DictEntry,
  ExamData,
  Exercise,
  Level,
  LevelAudioManifest,
  MorphParse,
  MorphTable,
  PlacementItem,
  ReferenceFile,
  ReviewItem,
  ReviewSampleFile,
  StoryFile,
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
export const loadReviewSample = () => getJson<ReviewSampleFile>('data/common/review-sample.json');
export const loadAudioIndex = () => getJson<AudioIndexGroup[]>('data/common/audio-index.json');
export const loadAudioCredits = () => getJson<AudioCredit[]>('data/common/audio-credits.json');
export const loadExam = (level: Level) => getJson<ExamData>(`data/${level}/exam.json`);
export const loadStory = (level: Level, id: string) =>
  getJson<StoryFile>(`data/${level}/${id}.json`);

/** Truyện theo id (tìm cấp trong danh mục). */
export async function findStory(
  id: string,
): Promise<{ story: StoryFile; info: CatalogStory } | null> {
  const c = await loadCatalog();
  for (const l of c.levels) {
    const info = l.stories?.find((x) => x.id === id);
    if (info) return { story: await loadStory(l.id, id), info };
  }
  return null;
}
export const loadAudioManifest = (level: Level) =>
  getJson<LevelAudioManifest>(`data/${level}/audio.json`);
export const loadPlacementBank = () => getJson<PlacementItem[]>('data/common/placement.json');

export function levelOfUnit(unitId: string): Level {
  return unitId.split('-')[0] as Level;
}

/** Cấp có bảng tra nhanh (data/<cấp>/reference.json). */
export async function referenceLevels(): Promise<Level[]> {
  return levelsWith(await loadCatalog(), 'reference.json');
}

/** Cấp có file `name` trong danh mục. */
function levelsWith(c: Catalog, name: string): Level[] {
  return (Object.keys(c.files) as Level[]).filter((L) => c.files[L]?.includes(`data/${L}/${name}`));
}

/**
 * Chỉ danh sách mục từ (không kèm bảng dạng từ) của những cấp được hỏi, cho nơi không cần tra dạng biến đổi
 * (ví dụ «từ của ngày» ở trang chủ): bảng dạng từ nặng gấp mấy lần và làm chậm lần tải đầu.
 * Dùng chung bộ nhớ đệm với `loadLexicon`, nên không tải lại file nào.
 */
export async function loadDictEntries(levels: readonly string[]): Promise<DictEntry[]> {
  const c = await loadCatalog();
  const want = levelsWith(c, 'dict.json').filter((L) => levels.includes(L));
  const rs = await Promise.allSettled(want.map((L) => getJson<DictEntry[]>(`data/${L}/dict.json`)));
  return rs.flatMap((r) => (r.status === 'fulfilled' ? r.value : []));
}

export interface Lexicon {
  entries: Map<string, DictEntry>;
  all: DictEntry[];
  morph: Map<string, MorphParse[]>;
}

/**
 * Chỉ từ điển (chưa có bảng dạng từ): đủ để duyệt và tìm theo từ gốc. Trang Từ điển vẽ ngay với phần này,
 * còn bảng dạng từ (morph.json, lớn hơn nhiều) tải sau, để trang hiện nhanh trên máy và mạng chậm.
 */
export async function loadDictionaryOnly(): Promise<Lexicon> {
  if (lexiconP) return lexiconP;
  const c = await loadCatalog();
  const all = await loadDictEntries(levelsWith(c, 'dict.json'));
  if (!all.length) throw new Error('Không tải được từ điển');
  return { entries: new Map(all.map((e) => [e.id, e])), all, morph: new Map() };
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

/** Mọi file của một cấp (dữ liệu và audio) — `data/<cấp>/files.json`; cấp chưa có nội dung thì rỗng. */
async function levelFiles(level: Level): Promise<string[]> {
  const c = await loadCatalog();
  if (!c.files[level]?.length) return [];
  return getJson<string[]>(`data/${level}/files.json`);
}

/** Tải trước toàn bộ file của một cấp vào cache để học offline (chỉ khi người học bấm nút). */
export async function downloadLevel(
  level: Level,
  onProgress?: (done: number, total: number) => void,
) {
  const files = await levelFiles(level);
  if (!('caches' in window)) throw new Error('Trình duyệt không hỗ trợ lưu offline.');
  await cacheFiles(level, files, onProgress);
  return files.length;
}

/** Lưu các file vào cache của cấp; bỏ qua file đã có. Tải song song tối đa 4 file một lúc. */
async function cacheFiles(
  level: Level,
  rels: string[],
  onProgress?: (done: number, total: number) => void,
) {
  const cache = await caches.open(`level-${level}`);
  let done = 0;
  let next = 0;
  let failed = 0;
  const worker = async () => {
    while (next < rels.length) {
      const url = dataUrl(rels[next++]!);
      try {
        if (!(await cache.match(url))) {
          const r = await fetch(url);
          if (r.ok) await cache.put(url, r);
          else failed++;
        }
      } catch {
        failed++;
      }
      onProgress?.(++done, rels.length);
    }
  };
  await Promise.all(Array.from({ length: Math.min(4, rels.length) }, worker));
  if (failed) throw new Error(`${failed} tệp chưa tải được`);
}

/**
 * Danh sách file cần để học offline một Unit (hoặc bài thi thử, khoá `<cấp>-exam`):
 * dữ liệu Unit, audio của chính Unit đó và các file chung của cấp (từ điển, bảng dạng từ).
 */
export async function unitFiles(
  level: Level,
  group: string,
): Promise<{ files: string[]; bytes: number }> {
  const m = await loadAudioManifest(level);
  const a = m[group] ?? { files: [], bytes: 0 };
  const data = group.endsWith('-exam') ? `data/${level}/exam.json` : `data/${level}/${group}.json`;
  const shared = [
    `data/${level}/dict.json`,
    `data/${level}/morph.json`,
    `data/${level}/audio.json`,
  ];
  return { files: [data, ...shared, ...a.files], bytes: a.bytes };
}

/** Tải audio và dữ liệu của MỘT Unit vào cache (khi mở Unit, hoặc khi bấm «Tải Unit để học offline»). */
export async function downloadUnit(
  level: Level,
  group: string,
  onProgress?: (done: number, total: number) => void,
) {
  if (!('caches' in window)) throw new Error('Trình duyệt không hỗ trợ lưu offline.');
  const { files } = await unitFiles(level, group);
  await cacheFiles(level, files, onProgress);
  return files.length;
}

export async function isUnitCached(level: Level, group: string): Promise<boolean> {
  if (!('caches' in window)) return false;
  const { files } = await unitFiles(level, group);
  const cache = await caches.open(`level-${level}`);
  for (const f of files) if (!(await cache.match(dataUrl(f)))) return false;
  return true;
}

/** Người dùng bật chế độ tiết kiệm dữ liệu thì không tự tải nền. */
export function saveDataOn(): boolean {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return !!c?.saveData;
}

export async function isLevelCached(level: Level): Promise<boolean> {
  if (!('caches' in window)) return false;
  const files = await levelFiles(level).catch(() => []);
  if (!files.length) return false;
  const cache = await caches.open(`level-${level}`);
  for (const f of files) if (!(await cache.match(dataUrl(f)))) return false;
  return true;
}

/** Tìm lại một bài tập theo id (dùng cho Sổ lỗi sai và thẻ ôn bài tập). */
export async function findExercise(id: string, unitId: string | null): Promise<Exercise | null> {
  // Câu hỏi của truyện (lib-<tên>.qNN) và của bài thi thử (<cấp>-exam.…) không thuộc Unit nào.
  const owner = id.split('.')[0] ?? '';
  try {
    if (owner.startsWith('lib-')) {
      const hit = (await findStory(owner))?.story.questions.find((e) => e.id === id);
      if (hit) return hit;
    }
    const exam = /^([a-c][0-2])-exam$/.exec(owner);
    if (exam) {
      const e = await loadExam(exam[1] as Level);
      const hit = e.sections.flatMap((s) => s.exercises).find((x) => x.id === id);
      if (hit) return hit;
    }
  } catch {
    // Không tải được (offline): rơi xuống tìm như cũ.
  }
  if (unitId) {
    const u = await loadUnit(levelOfUnit(unitId), unitId);
    const all = [
      ...u.practice,
      ...u.listening.exercises,
      ...naturalExercises(u),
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
