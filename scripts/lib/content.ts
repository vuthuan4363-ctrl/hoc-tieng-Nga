/**
 * Nạp toàn bộ nội dung trong /content, kiểm tra schema, và cung cấp các hàm duyệt
 * dùng chung cho validate, build-content, build-audio, collect-tokens.
 */
import { tapTexts } from '../../src/lib/tapText';
import { naturalExercises } from '../../src/lib/natural';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import type { z } from 'zod';
import {
  demoFileSchema,
  examFileSchema,
  levelHoursSchema,
  lexiconFileSchema,
  placementFileSchema,
  referenceFileSchema,
  storyFileSchema,
  unitSchema,
  fastVoice,
  LEVELS,
  type DemoFile,
  type ExamFile,
  type Entry,
  type Exercise,
  type LevelHours,
  type LexiconFile,
  type PlacementFile,
  type Level,
  type ReferenceFile,
  type StoryFile,
  type Unit,
  type Voice,
  type AudioVoice,
} from '../../content/schema';

export const ROOT = join(import.meta.dirname, '..', '..');
export const CONTENT = join(ROOT, 'content');
export const GENERATED = join(CONTENT, '_generated');

export interface Issue {
  level: 'error' | 'warning';
  file: string;
  path: string;
  message: string;
}

export interface Loaded<T> {
  file: string;
  data: T;
}

export interface LevelInfo {
  id: Level;
  title: string;
  exam: string;
  canDo: string;
  vocabTarget: number;
  phase: number;
  unitsPlanned: number;
}

export interface ContentSet {
  units: Loaded<Unit>[];
  lexicons: Loaded<LexiconFile>[];
  references: Loaded<ReferenceFile & { level: Level }>[];
  placements: Loaded<PlacementFile>[];
  exams: Loaded<ExamFile>[];
  stories: Loaded<StoryFile>[];
  demo: Loaded<DemoFile> | null;
  levels: LevelInfo[];
  levelHours: LevelHours | null;
  issues: Issue[];
}

function walk(dir: string): string[] {
  if (!existsSync(dir)) return [];
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out.sort();
}

export const rel = (p: string) => relative(ROOT, p);

function parseFile<S extends z.ZodType>(
  schema: S,
  file: string,
  issues: Issue[],
): z.infer<S> | null {
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(file, 'utf8'));
  } catch (e) {
    issues.push({ level: 'error', file: rel(file), path: '', message: `JSON lỗi: ${String(e)}` });
    return null;
  }
  const r = schema.safeParse(raw);
  if (!r.success) {
    for (const iss of r.error.issues)
      issues.push({
        level: 'error',
        file: rel(file),
        path: iss.path.join('.'),
        message: `schema: ${iss.message}`,
      });
    return null;
  }
  return r.data;
}

export function loadContent(): ContentSet {
  const issues: Issue[] = [];
  const units: Loaded<Unit>[] = [];
  const lexicons: Loaded<LexiconFile>[] = [];
  const references: Loaded<ReferenceFile & { level: Level }>[] = [];

  for (const level of LEVELS) {
    for (const f of walk(join(CONTENT, level)).filter((f) => f.endsWith('unit.json'))) {
      const u = parseFile(unitSchema, f, issues);
      if (u) {
        if (u.level !== level)
          issues.push({
            level: 'error',
            file: rel(f),
            path: 'level',
            message: `Unit nằm trong thư mục ${level} nhưng khai báo level=${u.level}`,
          });
        units.push({ file: rel(f), data: u });
      }
    }
  }
  for (const f of walk(join(CONTENT, 'lexicon')).filter((f) => f.endsWith('.json'))) {
    const l = parseFile(lexiconFileSchema, f, issues);
    if (l) lexicons.push({ file: rel(f), data: l });
  }
  for (const f of walk(join(CONTENT, 'reference')).filter((f) => f.endsWith('.json'))) {
    const r = parseFile(referenceFileSchema, f, issues);
    const level = f.split('/').pop()!.replace('.json', '') as Level;
    if (!LEVELS.includes(level))
      issues.push({
        level: 'error',
        file: rel(f),
        path: '',
        message: 'Tên file bảng tra phải là mã cấp, ví dụ a1.json',
      });
    else if (r) references.push({ file: rel(f), data: { ...r, level } });
  }
  const placements: Loaded<PlacementFile>[] = [];
  for (const f of walk(join(CONTENT, 'placement')).filter((f) => f.endsWith('.json'))) {
    const pf = parseFile(placementFileSchema, f, issues);
    if (pf && f.split('/').pop() !== `${pf.level}.json`)
      issues.push({
        level: 'error',
        file: rel(f),
        path: 'level',
        message: `Tên file phải là ${pf.level}.json`,
      });
    if (pf) placements.push({ file: rel(f), data: pf });
  }
  placements.sort((a, b) => LEVELS.indexOf(a.data.level) - LEVELS.indexOf(b.data.level));
  const exams: Loaded<ExamFile>[] = [];
  for (const f of walk(join(CONTENT, 'exam')).filter((f) => f.endsWith('.json'))) {
    const ef = parseFile(examFileSchema, f, issues);
    if (ef && f.split('/').pop() !== `${ef.level}.json`)
      issues.push({
        level: 'error',
        file: rel(f),
        path: 'level',
        message: `Tên file phải là ${ef.level}.json`,
      });
    if (ef) exams.push({ file: rel(f), data: ef });
  }
  const stories: Loaded<StoryFile>[] = [];
  for (const level of LEVELS)
    for (const f of walk(join(CONTENT, 'library', level)).filter((f) => f.endsWith('.json'))) {
      const st = parseFile(storyFileSchema, f, issues);
      if (!st) continue;
      if (f.split('/').pop() !== `${st.id}.json`)
        issues.push({
          level: 'error',
          file: rel(f),
          path: 'id',
          message: `Tên file phải là ${st.id}.json`,
        });
      if (st.level !== level)
        issues.push({
          level: 'error',
          file: rel(f),
          path: 'level',
          message: `Truyện nằm trong thư mục ${level} nhưng khai báo level=${st.level}`,
        });
      stories.push({ file: rel(f), data: st });
    }
  stories.sort((a, b) =>
    a.data.level === b.data.level
      ? a.data.order - b.data.order
      : LEVELS.indexOf(a.data.level) - LEVELS.indexOf(b.data.level),
  );
  const demoPath = join(CONTENT, 'demo', 'exercises.json');
  const demoData = existsSync(demoPath) ? parseFile(demoFileSchema, demoPath, issues) : null;
  const levels = (
    JSON.parse(readFileSync(join(CONTENT, 'config', 'levels.json'), 'utf8')) as {
      levels: LevelInfo[];
    }
  ).levels;
  const levelHours = parseFile(
    levelHoursSchema,
    join(CONTENT, 'config', 'level-hours.json'),
    issues,
  );
  units.sort((a, b) =>
    a.data.level === b.data.level
      ? a.data.order - b.data.order
      : LEVELS.indexOf(a.data.level) - LEVELS.indexOf(b.data.level),
  );
  return {
    units,
    lexicons,
    references,
    placements,
    exams,
    stories,
    demo: demoData ? { file: rel(demoPath), data: demoData } : null,
    levels,
    levelHours,
    issues,
  };
}

/** Mọi mục từ điển, kèm cấp và Unit nguồn. */
export interface DictItem {
  entry: Entry;
  level: Level;
  unit: string | null;
  file: string;
  path: string;
}

export function dictionaryItems(c: ContentSet): DictItem[] {
  const out: DictItem[] = [];
  for (const u of c.units)
    u.data.vocab.forEach((entry, i) =>
      out.push({ entry, level: u.data.level, unit: u.data.id, file: u.file, path: `vocab[${i}]` }),
    );
  for (const l of c.lexicons)
    l.data.entries.forEach((entry, i) =>
      out.push({ entry, level: l.data.level, unit: null, file: l.file, path: `entries[${i}]` }),
    );
  return out;
}

/** Mọi bài tập của một Unit, kèm phần chứa nó. */
export function unitExercises(u: Unit): { ex: Exercise; path: string }[] {
  return [
    ...u.practice.map((ex, i) => ({ ex, path: `practice[${i}]` })),
    ...u.listening.exercises.map((ex, i) => ({ ex, path: `listening.exercises[${i}]` })),
    ...naturalExercises(u).map((ex, i, all) => ({
      ex,
      path:
        i === all.length - 1 ? 'listening.natural.dictation' : `listening.natural.exercises[${i}]`,
    })),
    ...u.writing.exercises.map((ex, i) => ({ ex, path: `writing.exercises[${i}]` })),
    ...u.summary.test.map((ex, i) => ({ ex, path: `summary.test[${i}]` })),
  ];
}

/** Mọi bài tập của một bài thi thử, kèm đường dẫn. */
export function examExercises(e: ExamFile): { ex: Exercise; path: string }[] {
  return e.sections.flatMap((sec, i) =>
    sec.exercises.map((ex, j) => ({ ex, path: `sections[${i}].exercises[${j}]` })),
  );
}

/** Câu hỏi đọc hiểu của một truyện, kèm đường dẫn. */
export function storyExercises(st: StoryFile): { ex: Exercise; path: string }[] {
  return st.questions.map((ex, i) => ({ ex, path: `questions[${i}]` }));
}

export { NON_TEXT_KEYS, walkStrings } from './walk';

/* ------------------------------------------------------------------ */
/* Audio                                                               */
/* ------------------------------------------------------------------ */

export const DEFAULT_VOICE: Voice = 'kseniya';

export interface AudioItem {
  /** Thư mục cấp: a0…c2 hoặc "common". */
  bucket: Level | 'common';
  voice: AudioVoice;
  text: string;
  source: string;
}

/** Câu đầy đủ của bài điền chỗ trống (thay [[i]] bằng đáp án đầu tiên). */
export function fillGaps(text: string, answers: string[]): string {
  return text.replace(/\[\[(\d+)\]\]/g, (_, i: string) => answers[Number(i)] ?? '');
}

/** Mọi chữ chạm được để nghe trong bài tập (src/lib/tapText.ts), đọc bằng giọng mặc định. */
function tapAudio(ex: Exercise): { text: string }[] {
  return tapTexts(ex).map((text) => ({ text }));
}

function exerciseAudio(ex: Exercise): { text: string; voice?: Voice }[] {
  const out: { text: string; voice?: Voice }[] = [];
  switch (ex.type) {
    case 'mcq':
      if (ex.audio) out.push({ text: ex.audio.ru, voice: ex.audio.voice });
      break;
    case 'listen-choose':
    case 'dictation':
      out.push({ text: ex.audio.ru, voice: ex.audio.voice });
      break;
    case 'minimal-pair':
      out.push({ text: ex.pair[0] }, { text: ex.pair[1] });
      break;
    case 'stress':
      for (const w of ex.words) out.push({ text: w });
      break;
    case 'order-words':
      out.push({ text: ex.sentence });
      break;
    case 'order-paragraph':
      for (const s of ex.items) out.push({ text: s });
      break;
    case 'translate':
    case 'transform':
      out.push({ text: ex.answers[0]! });
      break;
    case 'reading-tf':
      out.push({ text: ex.text });
      break;
    case 'writing':
      out.push({ text: ex.sample });
      break;
    case 'gap':
    case 'inflect':
      out.push({
        text: fillGaps(
          ex.text,
          ex.gaps.map((g) => g.answers[0]!),
        ),
      });
      break;
    case 'aspect':
      out.push({
        text: fillGaps(
          ex.text,
          ex.gaps.map((g) => (g.answer === 'ipf' ? g.ipf : g.pf)),
        ),
      });
      break;
    case 'fix-error':
    case 'match':
      break;
  }
  return out;
}

function entryAudio(e: Entry): { text: string; voice?: Voice }[] {
  return [
    { text: e.ru, voice: e.voice },
    ...e.examples.map((x) => ({ text: x.ru, voice: e.voice })),
  ];
}

function blocksAudio(blocks: Unit['culture']['blocks']): { text: string }[] {
  const out: { text: string }[] = [];
  for (const b of blocks)
    if (b.kind === 'examples') for (const x of b.items) out.push({ text: x.ru });
  return out;
}

/** Danh sách mọi đoạn văn bản cần có audio. */
/** `dedupe: false` giữ mọi lần dùng (cần cho danh sách audio theo Unit). */
export function collectAudio(c: ContentSet, { dedupe = true } = {}): AudioItem[] {
  const items: AudioItem[] = [];
  const add = (
    bucket: AudioItem['bucket'],
    source: string,
    list: { text: string; voice?: AudioVoice }[],
  ) => {
    for (const x of list)
      items.push({ bucket, voice: x.voice ?? DEFAULT_VOICE, text: x.text, source });
  };
  for (const { data: u, file } of c.units) {
    const L = u.level;
    for (const e of u.vocab) add(L, `${file}#vocab.${e.id}`, entryAudio(e));
    const voices = new Map(u.dialogue.speakers.map((s) => [s.id, s.voice]));
    add(
      L,
      `${file}#dialogue`,
      u.dialogue.lines.map((l) => ({ text: l.ru, voice: voices.get(l.speaker) })),
    );
    for (const g of u.grammar) add(L, `${file}#grammar.${g.id}`, blocksAudio(g.blocks));
    add(L, `${file}#pronunciation`, [
      ...blocksAudio(u.pronunciation.blocks),
      ...u.pronunciation.drill.map((d) => ({ text: d.ru, voice: d.voice })),
    ]);
    add(
      L,
      `${file}#listening`,
      u.listening.audio.map((a) => ({ text: a.ru, voice: a.voice })),
    );
    const nat = u.listening.natural;
    if (nat) {
      const nv = new Map(nat.speakers.map((s) => [s.id, s.voice]));
      // Bản «nói», đọc nhanh: giọng có hậu tố FAST_SUFFIX (build-audio tăng tốc, giữ cao độ).
      add(
        L,
        `${file}#listening.natural`,
        nat.lines.map((l) => ({
          text: l.say ?? l.ru,
          voice: fastVoice(nv.get(l.speaker) ?? DEFAULT_VOICE),
        })),
      );
    }
    add(
      L,
      `${file}#speaking`,
      u.speaking.lines.map((a) => ({ text: a.ru, voice: a.voice })),
    );
    add(L, `${file}#culture`, blocksAudio(u.culture.blocks));
    // Trò «Động từ chuyển động»: câu đã điền đáp án, nghe được sau khi trả lời.
    add(
      L,
      `${file}#motion`,
      (u.motion ?? []).map((m) => ({
        text: fillGaps(m.text, [m.options.find((o) => o.correct)!.text]),
      })),
    );
    // Trò «Hội thoại nhập vai»: câu của nhân vật kia và mọi câu trả lời người học có thể chọn.
    for (const sc of u.roleplay ?? [])
      add(L, `${file}#${sc.id}`, [
        ...sc.turns.map((t) => ({ text: t.ru, voice: sc.partner.voice })),
        ...sc.turns.flatMap((t) => t.choices.map((x) => ({ text: x.ru, voice: sc.voice }))),
      ]);
    for (const { ex } of unitExercises(u)) {
      add(L, `${file}#${ex.id}`, exerciseAudio(ex));
      // «Chạm chữ Nga để nghe»: lựa chọn, ô chữ, từ trong bài tập.
      add(L, `${file}#${ex.id}.tap`, tapAudio(ex));
    }
  }
  for (const { data: l, file } of c.lexicons)
    for (const e of l.entries) add(l.level, `${file}#${e.id}`, entryAudio(e));
  // Câu nghe của test xếp lớp: dùng trước khi biết cấp, nên đặt ở thư mục chung.
  for (const { data: pf, file } of c.placements)
    for (const q of pf.questions)
      if (q.audio) add('common', `${file}#${q.id}`, [{ text: q.audio.ru, voice: q.audio.voice }]);
  for (const { data: e, file } of c.exams) {
    for (const { ex } of examExercises(e)) add(e.level, `${file}#${ex.id}`, exerciseAudio(ex));
    for (const sec of e.sections)
      for (const t of sec.speaking)
        add(e.level, `${file}#${t.id}`, [
          ...(t.question ? [{ text: t.question.ru, voice: t.question.voice }] : []),
          ...t.sample.map((x) => ({ text: x.ru, voice: x.voice })),
        ]);
  }
  for (const { data: st, file } of c.stories) {
    add(
      st.level,
      `${file}#paragraphs`,
      st.paragraphs.map((x) => ({ text: x.ru, voice: x.voice ?? st.voice })),
    );
    for (const { ex } of storyExercises(st)) {
      add(st.level, `${file}#${ex.id}`, exerciseAudio(ex));
      add(st.level, `${file}#${ex.id}.tap`, tapAudio(ex));
    }
  }
  if (c.demo)
    for (const ex of c.demo.data.exercises)
      add('common', `${c.demo.file}#${ex.id}`, exerciseAudio(ex));
  if (!dedupe) return items;
  // Bỏ trùng trong cùng một thư mục cấp.
  const seen = new Set<string>();
  return items.filter((it) => {
    const k = `${it.bucket}|${it.voice}|${it.text}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}
