/**
 * npm run build:content
 * Biên dịch nội dung đã kiểm tra trong /content thành các file tĩnh trong public/data,
 * chia theo cấp để tải lười (lazy) và cache offline theo từng cấp:
 *
 *   data/catalog.json            danh mục cấp + Unit + danh sách file từng cấp
 *   data/<cấp>/<unit>.json       một Unit
 *   data/<cấp>/dict.json         từ điển của cấp (kèm khoá tìm kiếm)
 *   data/<cấp>/morph.json        bảng tra dạng biến đổi → từ gốc (sinh từ pymorphy3)
 *   data/<cấp>/reference.json    bảng tra nhanh
 *   data/<cấp>/lib-<id>.json     một truyện của thư viện đọc
 *   data/common/demo.json        thư viện dạng bài tập
 *   data/common/review-index.json  danh sách đơn vị nội dung cho trang duyệt
 *   data/common/review-sample.json mẫu câu cho chế độ «Duyệt mẫu» (scripts/verify/sample.ts)
 *   data/common/audio-index.json   mọi đoạn audio theo Unit cho trang nghe duyệt (#/admin/audio)
 *
 * Audio người thật: public/audio/human/<khoá>.mp3 (cùng tên với file giọng máy) được ghi vào
 * catalog.humanAudio và vào danh sách file offline của cấp dùng đoạn đó.
 */
import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import {
  type AudioCredit,
  type AudioIndexGroup,
  type Catalog,
  type DictEntry,
  type ExamData,
  type ExamPointInfo,
  type Level,
  type LevelAudioManifest,
  type MorphTable,
  type PlacementItem,
  type ReviewItem,
} from '../content/schema';
import { stripVietnamese } from '../src/lib/normalize';
import { lookupKey, tokenize } from '../src/lib/russian';
import { audioKey } from '../src/lib/hash';
import {
  DEFAULT_VOICE,
  NON_TEXT_KEYS,
  ROOT,
  collectAudio,
  dictionaryItems,
  loadContent,
  examExercises,
  storyExercises,
  unitExercises,
  walkStrings,
} from './lib/content';
import { DictIndex, loadMorph } from './lib/dict';
import { buildSample } from './verify/sample';
import {
  autoVerify,
  type AsrResult,
  type AutoInputs,
  type IntonationResult,
  type StressVerify,
} from './lib/auto-verify';
import pkg from '../package.json' with { type: 'json' };

const c = loadContent();
if (c.issues.length) {
  for (const i of c.issues) console.error(`${i.file} › ${i.path}: ${i.message}`);
  process.exit(1);
}
const morph = loadMorph();
if (!morph) {
  console.error('Thiếu content/_generated/morph.json — chạy npm run build:lemmas');
  process.exit(1);
}
const dict = new DictIndex(dictionaryItems(c));
const OUT = join(ROOT, 'public', 'data');
rmSync(OUT, { recursive: true, force: true });
mkdirSync(join(OUT, 'common'), { recursive: true });

const write = (rel: string, data: unknown) => {
  const p = join(OUT, rel);
  mkdirSync(join(p, '..'), { recursive: true });
  writeFileSync(p, JSON.stringify(data));
  return `data/${rel}`;
};

function tokensOf(obj: unknown, into: Set<string>) {
  walkStrings(obj, (s, _p, key) => {
    if (NON_TEXT_KEYS.has(key)) return;
    for (const t of tokenize(s)) if (t.ru) into.add(lookupKey(t.text));
  });
}

const tokensByLevel = new Map<Level, Set<string>>();
const levelTokens = (L: Level) => {
  let s = tokensByLevel.get(L);
  if (!s) tokensByLevel.set(L, (s = new Set()));
  return s;
};
for (const u of c.units) tokensOf(u.data, levelTokens(u.data.level));
for (const l of c.lexicons) tokensOf(l.data, levelTokens(l.data.level));
for (const r of c.references) tokensOf(r.data, levelTokens(r.data.level));
for (const pf of c.placements) tokensOf(pf.data, levelTokens(pf.data.level));
for (const e of c.exams) tokensOf(e.data, levelTokens(e.data.level));
for (const st of c.stories) tokensOf(st.data, levelTokens(st.data.level));
if (c.demo) tokensOf(c.demo.data, levelTokens('a1'));

// Mọi dạng đã gặp của từng mục từ điển (để tìm theo dạng biến đổi).
const formsOf = new Map<string, Set<string>>();
for (const set of tokensByLevel.values())
  for (const k of set)
    for (const it of dict.resolve(k, morph)) {
      let f = formsOf.get(it.entry.id);
      if (!f) formsOf.set(it.entry.id, (f = new Set()));
      f.add(k);
    }

const files: Catalog['files'] = {};
const audioItems = collectAudio(c).map((it) => ({ ...it, key: audioKey(it.voice, it.text) }));
const allAudioUses = collectAudio(c, { dedupe: false }).map((it) => ({
  ...it,
  key: audioKey(it.voice, it.text),
}));
const HUMAN = join(ROOT, 'public', 'audio', 'human');
const humanFiles = existsSync(HUMAN)
  ? readdirSync(HUMAN)
      .filter((f) => f.endsWith('.mp3'))
      .map((f) => f.slice(0, -4))
  : [];
const usedKeys = new Set(audioItems.map((it) => it.key));
const humanAudio = humanFiles.filter((k) => usedKeys.has(k)).sort();
const humanSet = new Set(humanAudio);
const catalog: Catalog = {
  version: '',
  builtAt: new Date().toISOString(),
  levels: [],
  levelHours: c.levelHours!,
  files,
  humanAudio,
};

for (const info of c.levels) {
  const L = info.id;
  const list: string[] = [];
  const units = c.units.filter((u) => u.data.level === L);
  for (const u of units) list.push(write(`${L}/${u.data.id}.json`, u.data));

  const entries: DictEntry[] = dict.items
    .filter((it) => it.level === L)
    .map((it) => {
      const keys = new Set([lookupKey(it.entry.ru), ...(formsOf.get(it.entry.id) ?? [])]);
      for (const f of Object.values(it.entry.forms ?? {})) if (f) keys.add(lookupKey(f));
      return {
        ...it.entry,
        level: it.level,
        unit: it.unit,
        keys: [...keys],
        viKey: stripVietnamese(it.entry.vi.join(' ; ')).toLowerCase(),
      };
    });
  if (entries.length) list.push(write(`${L}/dict.json`, entries));

  const tokens = tokensByLevel.get(L);
  if (tokens?.size) {
    const table: MorphTable = {};
    for (const k of [...tokens].sort()) {
      const parses = morph.tokens[k] ?? [];
      const direct = dict.byKey.get(k) ?? [];
      const rows = parses.map((p) => ({
        entry: (dict.byKey.get(p.lemma) ?? direct)[0]?.entry.id ?? null,
        lemma: p.lemmaYo,
        tags: p.tags,
      }));
      // Mục khớp trực tiếp (thán từ, cụm cố định) luôn đứng đầu.
      if (direct.length && !rows.some((r) => r.entry === direct[0]!.entry.id))
        rows.unshift({ entry: direct[0]!.entry.id, lemma: k, tags: [] });
      // Dạng khai báo trong `forms` mà pymorphy3 quy về từ gốc khác (де́нег → деньга́): trỏ về đúng mục.
      for (const it of dict.byForm.get(k) ?? [])
        if (!rows.some((r) => r.entry === it.entry.id))
          rows.unshift({ entry: it.entry.id, lemma: lookupKey(it.entry.ru), tags: [] });
      table[k] = rows;
    }
    list.push(write(`${L}/morph.json`, table));
  }

  const ref = c.references.find((r) => r.data.level === L);
  if (ref) list.push(write(`${L}/reference.json`, ref.data));
  const exam = c.exams.find((e) => e.data.level === L);
  if (exam) {
    // Tên điểm ngữ pháp của các câu trong đề: trang kết quả «thi như thật» gom câu sai theo điểm
    // mà không phải tải mọi Unit.
    const points: Record<string, ExamPointInfo> = {};
    for (const { ex } of examExercises(exam.data)) {
      const id = ex.grammarPoint;
      if (!id || points[id]) continue;
      const u = c.units.find((x) => x.data.grammar.some((g) => g.id === id));
      const g = u?.data.grammar.find((x) => x.id === id);
      if (u && g) points[id] = { title: g.title, unitId: u.data.id, unitTitle: u.data.titleRu };
    }
    const data: ExamData = { ...exam.data, points };
    list.push(write(`${L}/exam.json`, data));
  }
  const stories = c.stories.filter((x) => x.data.level === L);
  for (const st of stories) list.push(write(`${L}/${st.data.id}.json`, st.data));

  const audioDir = join(ROOT, 'public', 'audio', L);
  if (existsSync(audioDir))
    for (const f of readdirSync(audioDir).sort())
      if (f.endsWith('.mp3')) list.push(`audio/${L}/${f}`);
  // Bản thu người thật của các đoạn thuộc cấp này cũng được tải trước khi học offline.
  for (const k of new Set(
    audioItems.filter((it) => it.bucket === L && humanSet.has(it.key)).map((it) => it.key),
  ))
    list.push(`audio/human/${k}.mp3`);

  // Audio theo Unit và theo bài thi thử: app tải nền khi người học mở Unit đó.
  const groupOf = new Map<string, string>(units.map((u) => [u.file, u.data.id]));
  if (exam) groupOf.set(exam.file, `${L}-exam`);
  for (const st of stories) groupOf.set(st.file, st.data.id);
  const manifest: LevelAudioManifest = {};
  for (const it of allAudioUses) {
    if (it.bucket !== L) continue;
    const g = groupOf.get(it.source.split('#')[0]!);
    if (!g) continue;
    const m = (manifest[g] ??= { files: [], bytes: 0 });
    for (const f of [
      `audio/${L}/${it.key}.mp3`,
      ...(humanSet.has(it.key) ? [`audio/human/${it.key}.mp3`] : []),
    ]) {
      if (m.files.includes(f)) continue;
      const path = join(ROOT, 'public', f);
      if (!existsSync(path)) continue;
      m.files.push(f);
      m.bytes += statSync(path).size;
    }
  }
  if (Object.keys(manifest).length) list.push(write(`${L}/audio.json`, manifest));

  // Danh sách đầy đủ (cả audio) chỉ cần khi tải cả cấp để học offline: để riêng ở data/<cấp>/files.json,
  // không nằm trong catalog.json mà trang nào cũng tải khi mở app (danh sách này lớn dần theo số file audio).
  // Catalog chỉ giữ file dữ liệu để biết cấp nào có từ điển, bảng tra…
  if (list.length) {
    const all = [...list, `data/${L}/files.json`];
    write(`${L}/files.json`, all);
    files[L] = all.filter((f) => f.startsWith('data/'));
  }
  catalog.levels.push({
    id: L,
    title: info.title,
    exam: info.exam,
    canDo: info.canDo,
    vocabTarget: info.vocabTarget,
    mockExam: !!exam,
    unitsPlanned: info.unitsPlanned,
    units: units.map((u) => ({
      id: u.data.id,
      level: L,
      order: u.data.order,
      titleRu: u.data.titleRu,
      titleVi: u.data.titleVi,
      minutes: u.data.minutes,
      topics: u.data.topics,
      art: u.data.art,
      vocabCount: u.data.vocab.length,
      exerciseCount: unitExercises(u.data).length,
    })),
    stories: stories.map(({ data: st }) => ({
      id: st.id,
      level: L,
      order: st.order,
      titleRu: st.titleRu,
      titleVi: st.titleVi,
      summary: st.summary,
      after: st.after,
      minutes: st.minutes,
      words: st.paragraphs.reduce((n, x) => n + tokenize(x.ru).filter((t) => t.ru).length, 0),
      source: st.source.kind,
    })),
  });
}

if (c.demo) write('common/demo.json', c.demo.data);

// Ngân hàng câu hỏi xếp lớp: một file chung, chỉ giữ trường cần cho người học.
const placement: PlacementItem[] = c.placements.flatMap(({ data: pf }) =>
  pf.questions.map((q) => ({
    id: q.id,
    level: pf.level,
    skill: q.skill,
    prompt: q.prompt,
    ...(q.text ? { text: q.text } : {}),
    ...(q.audio ? { audio: { ru: q.audio.ru, voice: q.audio.voice ?? DEFAULT_VOICE } } : {}),
    options: q.options,
    explain: q.explain,
  })),
);
if (placement.length) write('common/placement.json', placement);

// Danh sách duyệt nội dung, kèm kết quả kiểm chứng tự động (scripts/lib/auto-verify.ts).
const readJson = <T>(p: string): T | null =>
  existsSync(join(ROOT, p)) ? (JSON.parse(readFileSync(join(ROOT, p), 'utf8')) as T) : null;
const autoInputs: AutoInputs = {
  stress: readJson<StressVerify>('content/_generated/stress-verify.json'),
  asr: readJson<AsrResult>('content/audio/asr.json'),
  intonation: readJson<IntonationResult>('content/_generated/intonation.json'),
  human: humanSet,
};
const audioByFile = new Map<string, { text: string; key: string }[]>();
for (const it of allAudioUses) {
  const f = it.source.split('#')[0]!;
  if (!audioByFile.has(f)) audioByFile.set(f, []);
  audioByFile.get(f)!.push({ text: it.text, key: it.key });
}
const review: ReviewItem[] = [];
const R = (
  x: Omit<ReviewItem, 'reviewed' | 'reviewer' | 'auto'>,
  o: { reviewed: boolean; reviewer: string | null },
) =>
  review.push({
    ...x,
    reviewed: o.reviewed,
    reviewer: o.reviewer,
    auto: autoVerify(o, x.file, audioByFile.get(x.file) ?? [], autoInputs),
  });
for (const { file, data: u } of c.units) {
  R({ id: u.id, file, path: '', kind: 'Unit', title: `${u.titleRu} — ${u.titleVi}` }, u);
  u.vocab.forEach((e, i) =>
    R({ id: `${u.id}.vocab.${e.id}`, file, path: `vocab[${i}]`, kind: 'Từ mới', title: e.ru }, e),
  );
  R(
    { id: `${u.id}.dialogue`, file, path: 'dialogue', kind: 'Hội thoại', title: u.dialogue.title },
    u.dialogue,
  );
  u.grammar.forEach((g, i) =>
    R({ id: g.id, file, path: `grammar[${i}]`, kind: 'Ngữ pháp', title: g.title }, g),
  );
  R(
    {
      id: u.pronunciation.id,
      file,
      path: 'pronunciation',
      kind: 'Phát âm',
      title: u.pronunciation.title,
    },
    u.pronunciation,
  );
  for (const { ex, path } of unitExercises(u))
    R({ id: ex.id, file, path, kind: `Bài tập (${ex.type})`, title: ex.instruction }, ex);
  for (const k of ['listening', 'speaking', 'writing', 'culture', 'summary'] as const)
    R({ id: `${u.id}.${k}`, file, path: k, kind: 'Phần', title: u[k].title }, u[k]);
}
for (const { file, data: l } of c.lexicons)
  l.entries.forEach((e, i) =>
    R({ id: `lex.${e.id}`, file, path: `entries[${i}]`, kind: 'Từ điển', title: e.ru }, e),
  );
for (const { file, data: r } of c.references)
  r.sections.forEach((s, i) =>
    R({ id: `ref.${s.id}`, file, path: `sections[${i}]`, kind: 'Bảng tra', title: s.title }, s),
  );
for (const { file, data: pf } of c.placements)
  pf.questions.forEach((q, i) =>
    R({ id: q.id, file, path: `questions[${i}]`, kind: 'Test xếp lớp', title: q.prompt }, q),
  );
for (const { file, data: e } of c.exams) {
  R({ id: e.id, file, path: '', kind: 'Thi thử', title: `${e.titleRu} — ${e.titleVi}` }, e);
  e.sections.forEach((sec, i) => {
    R(
      { id: `${e.id}.${sec.id}`, file, path: `sections[${i}]`, kind: 'Phần thi', title: sec.title },
      sec,
    );
    sec.speaking.forEach((t, j) =>
      R(
        {
          id: t.id,
          file,
          path: `sections[${i}].speaking[${j}]`,
          kind: 'Nhiệm vụ nói',
          title: t.prompt,
        },
        t,
      ),
    );
  });
  for (const { ex, path } of examExercises(e))
    R({ id: ex.id, file, path, kind: `Bài tập (${ex.type})`, title: ex.instruction }, ex);
}
for (const { file, data: st } of c.stories) {
  R({ id: st.id, file, path: '', kind: 'Truyện đọc', title: `${st.titleRu} — ${st.titleVi}` }, st);
  for (const { ex, path } of storyExercises(st))
    R({ id: ex.id, file, path, kind: `Bài tập (${ex.type})`, title: ex.instruction }, ex);
}
if (c.demo)
  c.demo.data.exercises.forEach((ex, i) =>
    R(
      {
        id: ex.id,
        file: c.demo!.file,
        path: `exercises[${i}]`,
        kind: `Bài tập (${ex.type})`,
        title: ex.instruction,
      },
      ex,
    ),
  );
write('common/review-index.json', review);
const sample = buildSample();
if (sample) write('common/review-sample.json', sample);
const autoOk = review.filter((r) => r.auto?.ok).length;
catalog.autoVerified = { total: review.length, ok: autoOk };

// Danh sách nghe duyệt audio, nhóm theo Unit.
function groupTitle(id: string): string {
  const [kind, lv = ''] = id.split('/');
  if (kind === 'lexicon') return `Từ điển bổ sung ${lv.toUpperCase()}`;
  if (kind === 'placement') return `Test xếp lớp ${lv.toUpperCase()}`;
  if (kind === 'exam') return `Thi thử ${lv.toUpperCase()}`;
  if (kind === 'demo') return 'Thư viện dạng bài tập';
  return id;
}
const asrOf = (key: string) => {
  const r = autoInputs.asr?.files[key];
  return r ? { ok: r.ok, score: r.score, ...(r.heard ? { heard: r.heard } : {}) } : undefined;
};
const commonsMeta =
  readJson<{ commons?: Record<string, AudioCredit> }>('content/audio/human.json')?.commons ?? {};
const groups = new Map<string, AudioIndexGroup>();
const unitTitle = new Map(
  c.units.map((u) => [u.file, `${u.data.id.toUpperCase()} · ${u.data.titleRu}`]),
);
const unitId = new Map(c.units.map((u) => [u.file, u.data.id]));
for (const st of c.stories) {
  unitTitle.set(st.file, `Truyện ${st.data.level.toUpperCase()} · ${st.data.titleRu}`);
  unitId.set(st.file, st.data.id);
}
for (const it of audioItems) {
  const [file, where = ''] = it.source.split('#');
  const id = unitId.get(file!) ?? file!.replace(/^content\//, '').replace(/\.json$/, '');
  let g = groups.get(id);
  if (!g) groups.set(id, (g = { id, title: unitTitle.get(file!) ?? groupTitle(id), items: [] }));
  g.items.push({
    key: it.key,
    bucket: it.bucket,
    voice: it.voice,
    text: it.text,
    where,
    human: humanSet.has(it.key),
    ...(asrOf(it.key) ? { asr: asrOf(it.key) } : {}),
    ...(autoInputs.intonation?.items[it.key]
      ? {
          ik: {
            ok: autoInputs.intonation.items[it.key]!.ok,
            fails: autoInputs.intonation.items[it.key]!.fails,
          },
        }
      : {}),
    ...(commonsMeta[it.key]
      ? {
          credit: {
            author: commonsMeta[it.key]!.author,
            license: commonsMeta[it.key]!.license,
            source: commonsMeta[it.key]!.source,
          },
        }
      : {}),
  });
}
write('common/audio-index.json', [...groups.values()]);
const credits: AudioCredit[] = Object.entries(commonsMeta)
  .filter(([k]) => humanSet.has(k))
  .map(([, m]) => ({
    text: m.text,
    file: m.file,
    author: m.author,
    license: m.license,
    source: m.source,
  }))
  .sort((a, b) => a.text.localeCompare(b.text, 'ru'));
write('common/audio-credits.json', credits);

const hash = createHash('sha1')
  .update(JSON.stringify({ catalog, files }))
  .digest('hex')
  .slice(0, 10);
catalog.version = `${pkg.version}+${hash}`;
write('catalog.json', catalog);
console.log(
  `public/data: ${c.units.length} Unit, ${c.stories.length} truyện, ${dict.items.length} mục từ điển, ${review.length} đơn vị duyệt — phiên bản ${catalog.version}`,
);
