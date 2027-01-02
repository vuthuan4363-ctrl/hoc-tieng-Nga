/**
 * npm run validate:content
 *
 * Kiểm tra toàn bộ nội dung học:
 *  1. đúng schema (Zod);
 *  2. id không trùng, liên kết (bài tập, điểm ngữ pháp, người nói, cặp thể) hợp lệ;
 *  3. tiếng Nga có dấu trọng âm (trừ từ một âm tiết), có ё khi cần;
 *  4. mọi từ đều có trong từ điển; từ ngoài cấp độ bị cảnh báo;
 *  5. bài tập có đáp án hợp lệ (đúng số đáp án đúng, chỗ trống khớp, bẫy khác đáp án…);
 *  6. bảng dạng từ và bảng 6 cách (`cases`) của mục từ khớp với pymorphy3 và với dạng từ điển;
 *  7. mọi văn bản cần audio đều đã có file audio; văn bản TTS có đủ trọng âm và ё;
 *     bản thu người thật (public/audio/human) khớp tên với một đoạn đang dùng;
 *  8. trạng thái duyệt (reviewed/reviewer) nhất quán;
 *  9. thư viện đọc: Unit mở truyện hợp lệ, truyện không dùng từ chưa học, nguồn hết bản quyền có trong CREDITS.md.
 *
 * Thoát với mã 1 nếu có lỗi. `--strict` coi cảnh báo là lỗi.
 */
import { matchKind } from '../src/lib/explain';
import { englishIn } from '../src/lib/lang-check';
import { englishWords } from './lib/english';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import {
  EXAM_SECTIONS,
  LEVELS,
  PLACEMENT_MIN_PER_LEVEL,
  PLACEMENT_MIN_PER_SKILL,
  PLACEMENT_SKILLS,
  STORY_QUESTION_TYPES,
  type Exercise,
  type Level,
  type Unit,
} from '../content/schema';
import { normalizeAnswer } from '../src/lib/normalize';
import { audioKey } from '../src/lib/hash';
import {
  countVowels,
  lookupKey,
  missingStress,
  nfc,
  ruWords,
  stressedVowelIndex,
  tokenize,
} from '../src/lib/russian';
import {
  NON_TEXT_KEYS,
  ROOT,
  collectAudio,
  dictionaryItems,
  loadContent,
  examExercises,
  storyExercises,
  unitExercises,
  walkStrings,
  type Issue,
} from './lib/content';
import { ttsIssues } from './lib/tts-check';
import { DictIndex, loadMorph } from './lib/dict';

/** Danh sách dạng nói tắt được phép (DECISIONS mục 77), dùng chung với verify:asr. */
let spokenForms: Set<string> | null = null;
function spokenForm(t: string): boolean {
  spokenForms ??= new Set(
    (
      JSON.parse(readFileSync(join(ROOT, 'content/verify/spoken-forms.json'), 'utf8')) as {
        forms: { spoken: string }[];
      }
    ).forms.map((f) => plainLower(f.spoken)),
  );
  return spokenForms.has(plainLower(t));
}

const strict = process.argv.includes('--strict');
const c = loadContent();
const issues: Issue[] = [...c.issues];
const err = (file: string, path: string, message: string) =>
  issues.push({ level: 'error', file, path, message });
const warn = (file: string, path: string, message: string) =>
  issues.push({ level: 'warning', file, path, message });

const morph = loadMorph();
if (!morph)
  err('content/_generated/morph.json', '', 'Chưa có morph.json — chạy `npm run build:lemmas`.');
const dict = new DictIndex(dictionaryItems(c));

/* ---------- 2. id và liên kết ---------- */
const globalIds = new Map<string, string>();
const claim = (id: string, file: string, path: string) => {
  const prev = globalIds.get(id);
  if (prev) err(file, path, `id "${id}" bị trùng (đã dùng ở ${prev})`);
  else globalIds.set(id, `${file}#${path}`);
};
const entryIds = new Set<string>();
for (const it of dict.items) {
  if (entryIds.has(it.entry.id)) err(it.file, it.path, `id mục từ "${it.entry.id}" bị trùng`);
  entryIds.add(it.entry.id);
}
const byId = new Map(dict.items.map((it) => [it.entry.id, it.entry]));
for (const it of dict.items) {
  const pairId = it.entry.aspectPair;
  if (!pairId) continue;
  const pair = byId.get(pairId);
  if (!pair) {
    err(it.file, it.path, `aspectPair "${pairId}" không tồn tại`);
    continue;
  }
  // Cặp thể phải hai chiều và khác thể: де́лать (НСВ) ↔ сде́лать (СВ).
  if (pair.aspectPair !== it.entry.id)
    err(it.file, it.path, `cặp thể không hai chiều: «${pair.ru}» không trỏ lại «${it.entry.ru}»`);
  if (!it.entry.aspect || !pair.aspect || it.entry.aspect === pair.aspect)
    err(it.file, it.path, `cặp thể «${it.entry.ru}» — «${pair.ru}» phải có một НСВ và một СВ`);
}
// Trùng nguyên văn (cả trọng âm) giữa hai mục.
const exact = new Map<string, string>();
for (const it of dict.items) {
  const k = `${it.entry.ru.normalize('NFC')}|${it.entry.pos}`;
  if (exact.has(k)) err(it.file, it.path, `"${it.entry.ru}" trùng với ${exact.get(k)}`);
  else exact.set(k, `${it.file}#${it.path}`);
}

// Trò «Động từ chuyển động»: một chỗ trống, đúng một đáp án, lựa chọn không trùng, động từ có trong từ điển.
for (const { file, data: u } of c.units)
  (u.motion ?? []).forEach((m, i) => {
    const path = `motion[${i}]`;
    claim(m.id, file, path);
    if (!m.id.startsWith(`${u.id}.`)) err(file, path, `id "${m.id}" phải bắt đầu bằng "${u.id}."`);
    if ((m.text.match(/\[\[0\]\]/g) ?? []).length !== 1 || /\[\[[1-9]/.test(m.text))
      err(file, path, 'câu phải có đúng một chỗ trống [[0]]');
    const k = m.options.filter((o) => o.correct).length;
    if (k !== 1) err(file, path, `cần đúng một đáp án đúng, đang có ${k}`);
    const texts = m.options.map((o) => normalizeAnswer(o.text));
    if (new Set(texts).size !== texts.length) err(file, path, 'các lựa chọn bị trùng');
    if (!byId.has(m.verb)) err(file, path, `verb "${m.verb}" không có trong từ điển`);
  });

// Trò «Hội thoại nhập vai»: lượt nối đúng, đi được từ đầu tới mọi lượt và từ mọi lượt tới kết thúc.
for (const { file, data: u } of c.units)
  (u.roleplay ?? []).forEach((sc, i) => {
    const path = `roleplay[${i}]`;
    claim(sc.id, file, path);
    if (!sc.id.startsWith(`${u.id}.`))
      err(file, path, `id "${sc.id}" phải bắt đầu bằng "${u.id}."`);
    if (sc.voice === sc.partner.voice)
      err(file, path, 'giọng người học phải khác giọng nhân vật kia');
    const turns = new Map(sc.turns.map((t) => [t.id, t]));
    if (turns.size !== sc.turns.length) err(file, path, 'id lượt bị trùng');
    if (!turns.has(sc.start)) err(file, path, `start "${sc.start}" không có trong turns`);
    sc.turns.forEach((t, j) => {
      const tp = `${path}.turns[${j}]`;
      if (!t.choices.length) return;
      if (t.choices.length < 2) err(file, tp, 'lượt có lựa chọn cần ít nhất 2 lựa chọn');
      if (!t.choices.some((x) => x.verdict === 'best'))
        err(file, tp, 'cần ít nhất một lựa chọn best');
      const texts = t.choices.map((x) => normalizeAnswer(x.ru));
      if (new Set(texts).size !== texts.length) err(file, tp, 'các lựa chọn bị trùng');
      t.choices.forEach((x, k) => {
        if (x.next && !turns.has(x.next))
          err(file, `${tp}.choices[${k}]`, `next "${x.next}" không có trong turns`);
        if (x.verdict !== 'wrong' && !x.next)
          err(file, `${tp}.choices[${k}]`, 'lựa chọn best / ok phải có next');
      });
    });
    const nexts = (id: string) =>
      (turns.get(id)?.choices ?? []).flatMap((x) => (x.next ? [x.next] : []));
    const reach = new Set<string>();
    const stack = turns.has(sc.start) ? [sc.start] : [];
    while (stack.length) {
      const t = stack.pop()!;
      if (reach.has(t)) continue;
      reach.add(t);
      stack.push(...nexts(t));
    }
    for (const t of sc.turns)
      if (!reach.has(t.id)) err(file, path, `lượt "${t.id}" không đi tới được từ start`);
    // Lượt nào tới được kết thúc (đi ngược từ các lượt không có lựa chọn).
    const ends = new Set(sc.turns.filter((t) => !t.choices.length).map((t) => t.id));
    if (!ends.size) err(file, path, 'cần ít nhất một lượt kết thúc (không có lựa chọn)');
    let grew = true;
    while (grew) {
      grew = false;
      for (const t of sc.turns)
        if (!ends.has(t.id) && nexts(t.id).some((n) => ends.has(n))) {
          ends.add(t.id);
          grew = true;
        }
    }
    for (const t of sc.turns)
      if (!ends.has(t.id)) err(file, path, `từ lượt "${t.id}" không đi tới được kết thúc`);
  });

for (const { file, data: u } of c.units) {
  claim(u.id, file, 'id');
  for (const g of u.grammar) claim(g.id, file, `grammar.${g.id}`);
  claim(u.pronunciation.id, file, 'pronunciation.id');
  const exIds = new Set<string>();
  for (const { ex, path } of unitExercises(u)) {
    claim(ex.id, file, path);
    exIds.add(ex.id);
    if (!ex.id.startsWith(`${u.id}.`)) warn(file, path, `id bài tập nên bắt đầu bằng "${u.id}."`);
  }
  const practiceIds = new Set(u.practice.map((e) => e.id));
  // Ngữ điệu mẫu: từ tâm phải có trong câu, đúng thứ tự; ИК-5 đi theo cặp (lên giọng, hạ giọng).
  u.pronunciation.drill.forEach((d, i) => {
    if (!d.ik) return;
    const ws = ruWords(d.ru).map((w) => nfc(w));
    let from = 0;
    d.ik.forEach((k, j) => {
      const at = ws.indexOf(nfc(k.word), from);
      if (at < 0)
        err(
          file,
          `pronunciation.drill[${i}].ik[${j}]`,
          `«${k.word}» không có trong câu (hoặc sai thứ tự)`,
        );
      else from = at + 1;
    });
    const fives = d.ik.map((k) => k.type === 5);
    for (let j = 0; j < fives.length;) {
      if (!fives[j]) j++;
      else if (fives[j + 1]) j += 2;
      else {
        err(
          file,
          `pronunciation.drill[${i}].ik[${j}]`,
          'ИК-5 cần hai từ liền nhau: lên giọng rồi hạ giọng',
        );
        j++;
      }
    }
  });
  for (const id of u.pronunciation.exercises)
    if (!practiceIds.has(id))
      err(file, 'pronunciation.exercises', `"${id}" không có trong phần luyện tập`);
  const grammarIds = new Set(u.grammar.map((g) => g.id));
  for (const { ex, path } of unitExercises(u))
    if (ex.grammarPoint && !grammarIds.has(ex.grammarPoint))
      warn(file, path, `grammarPoint "${ex.grammarPoint}" không thuộc Unit này`);
  const speakers = new Set(u.dialogue.speakers.map((s) => s.id));
  u.dialogue.lines.forEach((l, i) => {
    if (!speakers.has(l.speaker))
      err(file, `dialogue.lines[${i}]`, `người nói "${l.speaker}" không tồn tại`);
  });
  // «Nghe tốc độ tự nhiên» (DECISIONS mục 77): bắt buộc từ B1.
  const nat = u.listening.natural;
  if (!nat && /^[bc][12]$/.test(u.level))
    err(file, 'listening', 'từ B1 cần bài «Nghe tốc độ tự nhiên» (listening.natural)');
  if (nat) {
    const ns = new Set(nat.speakers.map((s) => s.id));
    nat.lines.forEach((l, i) => {
      if (!ns.has(l.speaker))
        err(file, `listening.natural.lines[${i}]`, `người nói "${l.speaker}" không tồn tại`);
      if (l.say !== undefined && plainLower(l.say) === plainLower(l.ru))
        warn(file, `listening.natural.lines[${i}]`, '`say` giống hệt `ru` — bỏ `say`');
    });
    const said = nat.lines.map((l) => plainLower(l.say ?? l.ru)).join(' ');
    const std = nat.lines.map((l) => plainLower(l.ru)).join(' ');
    nat.reductions.forEach((r, i) => {
      if (!spokenForm(r.spoken))
        err(
          file,
          `listening.natural.reductions[${i}]`,
          `«${r.spoken}» chưa có trong content/verify/spoken-forms.json`,
        );
      if (!said.includes(plainLower(r.spoken)))
        err(file, `listening.natural.reductions[${i}]`, `«${r.spoken}» không có trong bản «nói»`);
      if (!std.includes(plainLower(r.standard)))
        err(file, `listening.natural.reductions[${i}]`, `«${r.standard}» không có trong bản chuẩn`);
    });
    if (!nat.reductions.some((r) => plainLower(nat.dictation.say).includes(plainLower(r.spoken))))
      err(file, 'listening.natural.dictation', 'câu chép chính tả cần chứa một cụm bị nuốt âm');
    if (!nat.dictation.answers.some((a) => std.includes(plainLower(a))))
      warn(file, 'listening.natural.dictation', 'đáp án chép chính tả không có trong bản chuẩn');
  }
  const total = unitExercises(u).length;
  if (u.practice.length < 15) err(file, 'practice', 'cần ít nhất 15 bài luyện tập');
  if (total > 80) warn(file, '', `Unit có ${total} bài tập — có thể quá dài`);
}
if (c.demo)
  for (const [i, ex] of c.demo.data.exercises.entries())
    claim(ex.id, c.demo.file, `exercises[${i}]`);

/* ---------- 2b. bài thi thử cuối cấp ---------- */
for (const { file, data: e } of c.exams) {
  claim(e.id, file, 'id');
  for (const { ex, path } of examExercises(e)) {
    claim(ex.id, file, path);
    if (!ex.id.startsWith(`${e.id}.`)) warn(file, path, `id bài tập nên bắt đầu bằng "${e.id}."`);
    // Điểm ngữ pháp dùng để gom câu sai ở trang kết quả «thi như thật» và đưa vào ôn tập.
    if (ex.grammarPoint) {
      const owner = c.units.find((u) => u.data.grammar.some((g) => g.id === ex.grammarPoint));
      if (!owner) err(file, path, `grammarPoint "${ex.grammarPoint}" không có trong Unit nào`);
      else if (LEVELS.indexOf(owner.data.level) > LEVELS.indexOf(e.level))
        err(file, path, `grammarPoint "${ex.grammarPoint}" thuộc cấp cao hơn bài thi`);
    }
  }
  e.sections.forEach((sec, i) => {
    const path = `sections[${i}]`;
    if (sec.id !== EXAM_SECTIONS[i])
      err(file, `${path}.id`, `phần thứ ${i + 1} phải là "${EXAM_SECTIONS[i]}"`);
    sec.speaking.forEach((t, j) => claim(t.id, file, `${path}.speaking[${j}]`));
    if (sec.id === 'speaking') {
      if (sec.speaking.length < 3) err(file, path, 'phần nói cần ít nhất 3 nhiệm vụ');
      if (sec.exercises.length)
        err(file, path, 'phần nói chỉ dùng `speaking`, không dùng `exercises`');
    } else {
      if (sec.speaking.length) err(file, path, 'chỉ phần nói mới có `speaking`');
      const min = sec.id === 'writing' ? 2 : 10;
      if (sec.exercises.length < min)
        err(file, path, `phần ${sec.id} cần ít nhất ${min} bài, mới có ${sec.exercises.length}`);
      if (sec.id === 'writing' && sec.exercises.some((x) => x.type !== 'writing'))
        warn(file, path, 'phần viết nên chỉ gồm bài dạng writing (tự chấm theo tiêu chí)');
      if (sec.id !== 'writing' && sec.exercises.some((x) => x.type === 'writing'))
        err(file, path, 'bài writing chỉ đặt trong phần viết');
      if (
        sec.id === 'listening' &&
        sec.exercises.some((x) => x.type !== 'listen-choose' && x.type !== 'dictation')
      )
        err(file, path, 'phần nghe chỉ gồm bài nghe (listen-choose, dictation)');
    }
  });
}

/* ---------- 2c. thư viện đọc ---------- */
// Mỗi Unit trong cùng cấp có minh hoạ riêng.
{
  const seenArt = new Map<string, string>();
  for (const { file, data: u } of c.units) {
    const k = `${u.level}:${u.art}`;
    if (seenArt.has(k)) err(file, 'art', `minh hoạ «${u.art}» đã dùng cho ${seenArt.get(k)}`);
    else seenArt.set(k, u.id);
  }
}
const unitIndex = new Map(c.units.map((u, i) => [u.data.id, i]));
const unitLevel = new Map(c.units.map((u) => [u.data.id, u.data.level]));
for (const { file, data: st } of c.stories) {
  claim(st.id, file, 'id');
  const afterLevel = unitLevel.get(st.after);
  if (!afterLevel) err(file, 'after', `Unit "${st.after}" không tồn tại`);
  else if (LEVELS.indexOf(afterLevel) > LEVELS.indexOf(st.level))
    err(file, 'after', `Unit mở truyện (${st.after}) ở cấp cao hơn truyện (${st.level})`);
  for (const { ex, path } of storyExercises(st)) {
    claim(ex.id, file, path);
    if (!ex.id.startsWith(`${st.id}.`)) warn(file, path, `id câu hỏi nên bắt đầu bằng "${st.id}."`);
    if (!(STORY_QUESTION_TYPES as readonly string[]).includes(ex.type))
      err(file, path, `câu hỏi đọc hiểu chỉ dùng dạng ${STORY_QUESTION_TYPES.join(', ')}`);
  }
  if (st.source.kind === 'public-domain') {
    const credits = existsSync(join(ROOT, 'CREDITS.md'))
      ? readFileSync(join(ROOT, 'CREDITS.md'), 'utf8').normalize('NFC')
      : '';
    const plain = (x: string) =>
      x
        .normalize('NFD')
        .replace(/\u0301/g, '')
        .normalize('NFC');
    if (!credits.includes(plain(st.source.work)))
      err(file, 'source', `CREDITS.md chưa ghi tác phẩm «${plain(st.source.work)}»`);
  }
}
for (const L of LEVELS) {
  const orders = c.stories.filter((x) => x.data.level === L).map((x) => x.data.order);
  orders.forEach((o, i) => {
    if (o !== i + 1)
      err(`content/library/${L}`, '', `thứ tự truyện không liên tục: ${orders.join(', ')}`);
  });
}

// Thứ tự Unit trong một cấp phải liên tục 1, 2, 3…
for (const L of LEVELS) {
  const orders = c.units.filter((u) => u.data.level === L).map((u) => u.data.order);
  orders.forEach((o, i) => {
    if (o !== i + 1) err(`content/${L}`, '', `thứ tự Unit không liên tục: ${orders.join(', ')}`);
  });
}

/* ---------- 3 & 4. tiếng Nga: trọng âm, ё, từ điển, cấp độ ---------- */
const reportedMissing = new Set<string>();
/** Giới từ hai âm tiết luôn đọc lướt, không mang trọng âm riêng (обо мне́). */
const UNSTRESSED_OK = new Set([
  'из-за',
  'из-под',
  'обо',
  'ото',
  'изо',
  'подо',
  'надо',
  'передо',
  'предо',
]);
/**
 * Lời đề tiếng Nga (kiểu ТРКИ) là ngôn ngữ chỉ dẫn, cố ý cao hơn cấp của bài (DECISIONS mục 76):
 * chỉ kiểm trọng âm và ё, không kiểm từ điển hay cấp từ. Bản «nói» của «Nghe tốc độ tự nhiên» (`say`,
 * `spoken`: щас, чё, здра́сте) cũng vậy: dạng nuốt âm không có trong từ điển (DECISIONS mục 77).
 */
const META_RU_KEYS = new Set(['instructionRu', 'promptRu', 'say', 'spoken']);

/** Bỏ dấu trọng âm, dấu câu, hoa/thường, е/ё: để so chuỗi trong «Nghe tốc độ tự nhiên». */
function plainLower(t: string): string {
  return t
    .normalize('NFD')
    .replace(/\u0301/g, '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[^а-яa-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function checkRussian(
  obj: unknown,
  file: string,
  level: Level | null,
  base = '',
  /** Từ được phép thiếu trong từ điển (đã có chú giải ngay trong bài). */
  allow?: Set<string>,
) {
  walkStrings(obj, (s, path, key) => {
    if (NON_TEXT_KEYS.has(key)) return;
    const where = base ? `${base}.${path}` : path;
    // Một từ trộn chữ Kirin và chữ Latin hay tiếng Việt (gõ nhầm bàn phím: «Хợp», «гạch») là lỗi.
    // Ký hiệu phiên âm (ə, ʲ…) nằm ngoài các dải dưới đây nên được phép: «мəлако́».
    for (const m of s.normalize('NFC').matchAll(/[\p{L}\p{M}]+/gu)) {
      if (/\p{Script=Cyrillic}/u.test(m[0]) && /[A-Za-z\u00C0-\u024F\u1E00-\u1EFF]/u.test(m[0]))
        err(file, where, `từ trộn chữ Kirin và chữ Latin: «${m[0]}»`);
    }
    let prev = '';
    for (const t of tokenize(s)) {
      if (!t.ru) continue;
      const w = t.text;
      // Trọng âm dời sang не́ (не́ был, не́ было, не́ были): từ ngay sau không mang trọng âm riêng.
      const afterStressedNe = prev === 'не\u0301';
      prev = w.normalize('NFC').toLowerCase();
      const isAbbr = w.length > 1 && w === w.toUpperCase();
      if (isAbbr) continue;
      if (missingStress(w) && !UNSTRESSED_OK.has(w.toLowerCase()) && !afterStressedNe)
        err(file, where, `thiếu dấu trọng âm: «${w}»`);
      const k = lookupKey(w);
      if (morph && !/[ёЁ]/.test(w) && morph.yo[k])
        warn(file, where, `nên viết ё: «${w}» → «${morph.yo[k]}»`);
      if (META_RU_KEYS.has(key)) continue;
      if (w.length === 1) continue; // chữ cái đơn lẻ khi nói về chữ viết
      if (morph && !morph.tokens[k]) {
        err(file, where, `morph.json chưa có «${w}» — chạy \`npm run build:lemmas\``);
        continue;
      }
      const lvl = dict.lowestLevel(w, morph);
      if (lvl === null) {
        if (allow?.has(k)) continue;
        const id = `${file}|${k}`;
        if (!reportedMissing.has(id)) {
          reportedMissing.add(id);
          err(file, where, `từ «${w}» chưa có trong từ điển (thêm vào Unit hoặc content/lexicon)`);
        }
      } else if (level && LEVELS.indexOf(lvl) > LEVELS.indexOf(level)) {
        // Từ đã chú giải ngay trong bài (glossary của truyện) thì không cần thuộc cấp của bài.
        if (allow?.has(k)) continue;
        warn(
          file,
          where,
          `từ «${w}» thuộc cấp ${lvl.toUpperCase()}, cao hơn cấp ${level.toUpperCase()} của bài`,
        );
      }
    }
  });
}
/** Dạng nói tắt của «Nghe tốc độ tự nhiên» (щас, грит…) được nhắc lại trong giải thích tiếng Việt. */
function spokenKeys(u: Unit): Set<string> | undefined {
  const n = u.listening.natural;
  if (!n) return undefined;
  return new Set(
    n.reductions.flatMap((r) =>
      tokenize(r.spoken)
        .filter((t) => t.ru)
        .map((t) => lookupKey(t.text)),
    ),
  );
}
for (const u of c.units) checkRussian(u.data, u.file, u.data.level, '', spokenKeys(u.data));
for (const l of c.lexicons) checkRussian(l.data, l.file, l.data.level);
for (const r of c.references) checkRussian(r.data, r.file, r.data.level);
for (const e of c.exams) checkRussian(e.data, e.file, e.data.level);
/** Khoá tra của mọi từ trong chú giải truyện. */
const glossKeys = (g: { ru: string }[]) =>
  new Set(g.flatMap((x) => tokenize(x.ru).flatMap((t) => (t.ru ? [lookupKey(t.text)] : []))));
for (const st of c.stories)
  checkRussian(st.data, st.file, st.data.level, '', glossKeys(st.data.glossary));
// Truyện chỉ nên dùng từ đã học tới Unit mở truyện (từ trong mục từ điển bổ sung cùng cấp coi như đã biết).
if (morph)
  for (const { file, data: st } of c.stories) {
    const limit = unitIndex.get(st.after);
    if (limit === undefined) continue;
    const gloss = glossKeys(st.glossary);
    const seen = new Set<string>();
    walkStrings({ paragraphs: st.paragraphs, questions: st.questions }, (s, path, key) => {
      if (NON_TEXT_KEYS.has(key)) return;
      for (const t of tokenize(s)) {
        if (!t.ru || t.text.length === 1) continue;
        const k = lookupKey(t.text);
        if (seen.has(k) || gloss.has(k)) continue;
        seen.add(k);
        const hits = dict.resolve(k, morph);
        if (!hits.length) continue;
        const first = Math.min(
          ...hits.map((h) =>
            h.unit === null
              ? LEVELS.indexOf(h.level) <= LEVELS.indexOf(st.level)
                ? -1
                : Infinity
              : (unitIndex.get(h.unit) ?? Infinity),
          ),
        );
        if (first > limit) {
          const u = hits.find((h) => h.unit !== null)?.unit ?? 'cấp cao hơn';
          warn(
            file,
            path,
            `từ «${t.text}» học ở ${u}, sau Unit mở truyện (${st.after}); thêm vào glossary hoặc đổi từ`,
          );
        }
      }
    });
  }
if (c.demo) checkRussian(c.demo.data, c.demo.file, null);
for (const L of c.levels) {
  checkRussian({ exam: L.exam, canDo: L.canDo }, 'content/config/levels.json', null, L.id);
  const have = c.units.filter((u) => u.data.level === L.id).length;
  if (have > L.unitsPlanned)
    err(
      'content/config/levels.json',
      L.id,
      `cấp có ${have} Unit nhưng unitsPlanned = ${L.unitsPlanned}; cập nhật số Unit dự kiến`,
    );
}
if (!c.levelHours) err('content/config/level-hours.json', '', 'thiếu hoặc sai cấu hình số giờ học');

/* ---------- 4c. không lọt chữ tiếng Anh ra giao diện tiếng Việt ---------- */
{
  /** Khoá có giá trị là mã (enum), không hiện ra giao diện. */
  const ENUM_KEYS = new Set([
    'art',
    'kind',
    'tone',
    'answer',
    'gender',
    'aspect',
    'case',
    'number',
  ]);
  const english = englishWords();
  const files: { file: string; data: unknown }[] = [
    ...c.units,
    ...c.lexicons,
    ...c.references,
    ...c.placements,
    ...c.exams,
    ...c.stories,
    ...(c.demo ? [c.demo] : []),
    ...c.levels.map((L) => ({ file: 'content/config/levels.json', data: L })),
  ];
  for (const { file, data } of files)
    walkStrings(data, (s, path, key) => {
      if (NON_TEXT_KEYS.has(key) || ENUM_KEYS.has(key)) return;
      const hits = englishIn(s.replace(/[\p{Script=Cyrillic}\u0301]+/gu, ' '), english);
      if (hits.length)
        err(
          file,
          path,
          `chữ tiếng Anh trên giao diện tiếng Việt: ${hits.map((h) => `«${h}»`).join(', ')} — dịch sang tiếng Việt (hoặc thêm vào LATIN_ALLOW nếu là từ mượn, tên riêng)`,
        );
    });
}

/* ---------- 5. bài tập ---------- */
function gapMarkers(text: string): number[] {
  return [...text.matchAll(/\[\[(\d+)\]\]/g)].map((m) => Number(m[1]));
}
function checkExercise(ex: Exercise, file: string, path: string) {
  const n = (s: string) => normalizeAnswer(s);
  switch (ex.type) {
    case 'mcq':
    case 'listen-choose': {
      const k = ex.options.filter((o) => o.correct).length;
      const multiple = ex.type === 'mcq' && ex.multiple;
      if (k === 0) err(file, path, 'trắc nghiệm không có đáp án đúng');
      if (!multiple && k !== 1) err(file, path, `trắc nghiệm một đáp án nhưng có ${k} đáp án đúng`);
      if (multiple && k < 2)
        warn(file, path, 'trắc nghiệm nhiều đáp án nhưng chỉ có 1 đáp án đúng');
      const texts = ex.options.map((o) => n(o.text));
      if (new Set(texts).size !== texts.length) err(file, path, 'các lựa chọn bị trùng');
      break;
    }
    case 'gap':
    case 'inflect':
    case 'aspect': {
      const marks = gapMarkers(ex.text);
      const expected = ex.gaps.map((_, i) => i);
      if (marks.join(',') !== expected.join(','))
        err(
          file,
          path,
          `chỗ trống [[i]] (${marks.join(',')}) không khớp số gaps (${ex.gaps.length})`,
        );
      if (ex.type !== 'aspect')
        ex.gaps.forEach((g, i) => {
          if (g.options && !g.answers.some((a) => g.options!.some((o) => n(o) === n(a))))
            err(file, `${path}.gaps[${i}]`, 'danh sách thả xuống không chứa đáp án đúng');
          for (const t of g.traps)
            if (g.answers.some((a) => n(a) === n(t.answer)))
              err(file, `${path}.gaps[${i}]`, `bẫy «${t.answer}» trùng với đáp án đúng`);
        });
      break;
    }
    case 'translate':
    case 'transform':
      for (const t of ex.traps)
        if (ex.answers.some((a) => n(a) === n(t.answer)))
          err(file, path, `bẫy «${t.answer}» trùng với đáp án đúng`);
      break;
    case 'order-words': {
      const words = ex.sentence.split(/\s+/);
      if (words.length < 2) err(file, path, 'câu cần ít nhất 2 từ');
      const sig = (s: string) => n(s).split(' ').sort().join(' ');
      for (const a of ex.alternatives)
        if (sig(a) !== sig(ex.sentence))
          err(file, path, `trật tự thay thế «${a}» dùng từ khác câu gốc`);
      break;
    }
    case 'order-paragraph':
      if (ex.translation && ex.translation.length !== ex.items.length)
        err(file, path, 'số câu dịch khác số câu');
      break;
    case 'stress':
      ex.words.forEach((w, i) => {
        if (stressedVowelIndex(w) === null)
          err(file, `${path}.words[${i}]`, `không xác định được trọng âm của «${w}»`);
        if (countVowels(w) < 2)
          warn(file, `${path}.words[${i}]`, `«${w}» chỉ có một âm tiết — bài đánh trọng âm quá dễ`);
      });
      break;
    case 'minimal-pair':
      if (ex.pair[0].normalize('NFC') === ex.pair[1].normalize('NFC'))
        err(file, path, 'hai từ trong cặp giống hệt nhau');
      break;
    case 'fix-error': {
      const toks = ex.sentence.split(/\s+/);
      const wrong = toks[ex.errorIndex];
      if (wrong === undefined)
        err(file, path, `errorIndex ${ex.errorIndex} vượt quá số từ (${toks.length})`);
      else if (ex.corrections.some((x) => n(x) === n(wrong)))
        err(file, path, 'từ sửa giống hệt từ sai');
      break;
    }
    case 'match': {
      const l = ex.pairs.map((p) => n(p.left));
      const r = ex.pairs.map((p) => p.right.trim().toLowerCase());
      if (new Set(l).size !== l.length || new Set(r).size !== r.length)
        err(file, path, 'cặp nối bị trùng');
      // Lời hướng dẫn và nhãn cột phải khớp loại cặp: «nghĩa» chỉ dùng khi cột phải là tiếng Việt.
      const kind = matchKind(ex);
      if (/(?<!(?:trái|đồng) )nghĩa/i.test(ex.instruction ?? '') && kind !== 'meaning')
        warn(file, path, `lời hướng dẫn nói «nghĩa» nhưng bài nối cặp loại «${kind}»`);
      if (kind === 'meaning' && ex.pairs.every((p) => /[а-яё]/i.test(p.right)))
        warn(file, path, 'bài nối cặp loại «meaning» nhưng cột phải toàn chữ Nga');
      break;
    }
    case 'reading-tf':
    case 'dictation':
    case 'writing':
      break;
  }
}
for (const u of c.units)
  for (const { ex, path } of unitExercises(u.data)) checkExercise(ex, u.file, path);
if (c.demo)
  c.demo.data.exercises.forEach((ex, i) => checkExercise(ex, c.demo!.file, `exercises[${i}]`));
for (const e of c.exams)
  for (const { ex, path } of examExercises(e.data)) checkExercise(ex, e.file, path);
for (const st of c.stories)
  for (const { ex, path } of storyExercises(st.data)) checkExercise(ex, st.file, path);

/* ---------- 6. bảng dạng từ ---------- */
if (morph)
  for (const it of dict.items) {
    if (!it.entry.forms && !it.entry.cases) continue;
    const fc = morph.formChecks[it.entry.id];
    if (!fc) {
      err(
        it.file,
        it.path,
        `chưa kiểm tra dạng từ của «${it.entry.ru}» — chạy \`npm run build:lemmas\``,
      );
      continue;
    }
    if (!fc.known) {
      warn(
        it.file,
        it.path,
        `pymorphy3 không biết «${it.entry.ru}» — cần người duyệt kiểm tra bảng dạng`,
      );
      continue;
    }
    for (const [field, r] of Object.entries(fc.forms)) {
      const cm = /^(sg|pl)([1-6])$/.exec(field);
      const where = cm
        ? `${it.path}.cases.${cm[1]}[${Number(cm[2]) - 1}]`
        : `${it.path}.forms.${field}`;
      if (r.ok === false) err(it.file, where, `«${r.given}» khác pymorphy3 («${r.pymorphy}»)`);
      else if (r.ok === null) warn(it.file, where, `pymorphy3 không sinh được dạng ${field}`);
    }
  }

/* ---------- 6c. bảng 6 cách (trường `cases`) khớp với mục từ ---------- */
for (const it of dict.items) {
  const cs = it.entry.cases;
  if (!cs) continue;
  const e = it.entry;
  const where = `${it.path}.cases`;
  if (e.pos !== 'noun') err(it.file, where, `chỉ danh từ mới có bảng cách («${e.ru}» là ${e.pos})`);
  if (!cs.sg && !cs.pl) err(it.file, where, 'bảng cách trống');
  const first = cs.sg?.[0] ?? cs.pl?.[0];
  if (first !== undefined && first !== e.ru)
    err(it.file, where, `cách 1 «${first}» khác dạng từ điển «${e.ru}»`);
  if (e.gender === 'pl' && cs.sg)
    err(it.file, where, 'danh từ chỉ có số nhiều không có bảng số ít');
  const same = (a: string | undefined, b: string | undefined, label: string) => {
    if (a !== undefined && b !== undefined && a !== b)
      err(it.file, where, `${label}: forms ghi «${a}», bảng cách ghi «${b}»`);
  };
  same(e.forms?.genSg, cs.sg?.[1], 'cách 2 số ít');
  same(e.forms?.nomPl, cs.pl?.[0], 'cách 1 số nhiều');
  same(e.forms?.genPl, cs.pl?.[1], 'cách 2 số nhiều');
  for (const f of [...(cs.sg ?? []), ...(cs.pl ?? [])])
    if ((f.match(/\u0301/g) ?? []).length > 1)
      err(it.file, where, `«${f}» có hơn một dấu trọng âm`);
}

/* ---------- 7. audio ---------- */
let audioMissing = 0;
/* ---------- 6b. ngân hàng câu hỏi xếp lớp ---------- */
{
  // Phải đo được tới cấp ngay trên cấp cao nhất đã có nội dung (để biết người học «vượt» nội dung).
  const top = Math.max(...c.units.map((u) => LEVELS.indexOf(u.data.level)), 0);
  for (const L of LEVELS.slice(0, Math.min(top + 2, LEVELS.length)))
    if (!c.placements.some((pf) => pf.data.level === L))
      err(
        `content/placement/${L}.json`,
        '',
        `thiếu ngân hàng câu hỏi xếp lớp cấp ${L.toUpperCase()}`,
      );
  for (const { file, data: pf } of c.placements) {
    checkRussian(pf, file, pf.level);
    if (pf.questions.length < PLACEMENT_MIN_PER_LEVEL)
      err(
        file,
        'questions',
        `cần ít nhất ${PLACEMENT_MIN_PER_LEVEL} câu, mới có ${pf.questions.length}`,
      );
    for (const sk of PLACEMENT_SKILLS) {
      const n = pf.questions.filter((q) => q.skill === sk).length;
      if (n < PLACEMENT_MIN_PER_SKILL)
        err(
          file,
          'questions',
          `kỹ năng ${sk}: cần ít nhất ${PLACEMENT_MIN_PER_SKILL} câu, mới có ${n}`,
        );
    }
    const seenPrompt = new Map<string, string>();
    pf.questions.forEach((q, i) => {
      const path = `questions[${i}]`;
      claim(q.id, file, path);
      if (!q.id.startsWith(`pl.${pf.level}.`))
        err(file, path, `id phải bắt đầu bằng «pl.${pf.level}.»`);
      const nOk = q.options.filter((o) => o.correct).length;
      if (nOk !== 1) err(file, path, `cần đúng 1 đáp án đúng, đang có ${nOk}`);
      const texts = q.options.map((o) => normalizeAnswer(o.text));
      if (new Set(texts).size !== texts.length) err(file, path, 'có hai lựa chọn trùng nhau');
      if (q.skill === 'listening' && !q.audio) err(file, path, 'câu nghe phải có audio');
      if (q.skill !== 'listening' && q.audio) err(file, path, 'chỉ câu nghe mới có audio');
      if (q.skill === 'reading' && !q.text) err(file, path, 'câu đọc hiểu phải có đoạn văn (text)');
      const key = `${q.prompt}|${q.text ?? ''}|${q.audio?.ru ?? ''}`;
      if (seenPrompt.has(key)) err(file, path, `trùng câu hỏi với ${seenPrompt.get(key)}`);
      seenPrompt.set(key, path);
    });
  }
}

const audioItems = collectAudio(c);
for (const a of audioItems) {
  const f = join(ROOT, 'public', 'audio', a.bucket, `${audioKey(a.voice, a.text)}.mp3`);
  if (!existsSync(f)) {
    audioMissing++;
    if (audioMissing <= 10)
      err(a.source, '', `thiếu audio cho «${a.text}» (${a.voice}) — chạy \`npm run build:audio\``);
  }
}
if (audioMissing > 10)
  err('public/audio', '', `… và ${audioMissing - 10} đoạn audio khác còn thiếu`);

// Văn bản đưa vào TTS: thiếu trọng âm hoặc ё là LỖI (giọng máy sẽ đọc sai).
const ttsSeen = new Set<string>();
for (const a of audioItems) {
  if (ttsSeen.has(a.text)) continue;
  ttsSeen.add(a.text);
  for (const i of ttsIssues(a.text, morph?.yo)) err(a.source, '', i.message);
}
const overridesFile = join(ROOT, 'content', 'audio', 'overrides.json');
const overrides = (
  JSON.parse(readFileSync(overridesFile, 'utf8')) as { replacements: { say: string }[] }
).replacements;
overrides.forEach((o, i) => {
  for (const x of ttsIssues(o.say, morph?.yo))
    err('content/audio/overrides.json', `replacements[${i}].say`, x.message);
});

// Bản thu người thật: tên file phải trùng với khoá audio của một đoạn đang dùng, và phải có
// người thu đã ký giấy đồng ý (content/audio/human.json).
interface HumanSpeaker {
  id: string;
  name: string;
  consentSigned: string;
  license: string;
}
/** Bản thu lấy từ Wikimedia Commons / Lingua Libre (scripts/verify/commons_audio.py). */
interface CommonsAudio {
  text: string;
  file: string;
  source: string;
  author: string;
  license: string;
  licenseUrl: string;
}
const humanMeta = JSON.parse(
  readFileSync(join(ROOT, 'content', 'audio', 'human.json'), 'utf8'),
) as {
  speakers: HumanSpeaker[];
  files: Record<string, string>;
  commons?: Record<string, CommonsAudio>;
};
// Chỉ nhận giấy phép cho phép phát tán kèm ghi công: CC0, CC BY, CC BY-SA.
const COMMONS_LICENSE = /^(CC0( 1\.0)?|CC[ -]BY([ -]SA)?[ -]\d\.\d( [a-z-]+)?)$/i;
for (const [k, a] of Object.entries(humanMeta.commons ?? {})) {
  const where = `commons.${k}`;
  if (!COMMONS_LICENSE.test(a.license ?? ''))
    err(
      'content/audio/human.json',
      where,
      `giấy phép «${a.license}» không thuộc CC0 / CC BY / CC BY-SA`,
    );
  if (!a.author || !a.source?.startsWith('https://commons.wikimedia.org/') || !a.file)
    err('content/audio/human.json', where, 'thiếu tác giả, tên file hoặc liên kết nguồn Commons');
  if (audioKey('kseniya', a.text) !== k && !audioItems.some((it) => it.text === a.text))
    warn('content/audio/human.json', where, `văn bản «${a.text}» không còn trong nội dung`);
}
const humanSpeakers = new Map(humanMeta.speakers.map((sp) => [sp.id, sp]));
humanMeta.speakers.forEach((sp, i) => {
  if (!sp.name || !/^\d{4}-\d{2}-\d{2}$/.test(sp.consentSigned ?? '') || !sp.license)
    err(
      'content/audio/human.json',
      `speakers[${i}]`,
      'người thu cần name, consentSigned (ngày ký giấy đồng ý, YYYY-MM-DD) và license',
    );
});
const HUMAN = join(ROOT, 'public', 'audio', 'human');
if (existsSync(HUMAN)) {
  const keys = new Set(audioItems.map((a) => audioKey(a.voice, a.text)));
  for (const f of readdirSync(HUMAN)) {
    if (f.startsWith('.') || f === 'README.md') continue;
    const sp = humanMeta.files[f.slice(0, -4)];
    const fromCommons = humanMeta.commons?.[f.slice(0, -4)];
    if (f.endsWith('.mp3') && !fromCommons && (!sp || !humanSpeakers.has(sp)))
      err(
        `public/audio/human/${f}`,
        '',
        'bản thu chưa ghi người thu (có giấy đồng ý) hoặc nguồn Commons có giấy phép trong content/audio/human.json',
      );
    if (!f.endsWith('.mp3')) warn(`public/audio/human/${f}`, '', 'chỉ nhận file .mp3');
    else if (!keys.has(f.slice(0, -4)))
      warn(
        `public/audio/human/${f}`,
        '',
        'không khớp đoạn audio nào đang dùng (văn bản đã đổi?) — xem tên file đúng ở #/admin/audio',
      );
  }
}

/* ---------- 7b. biến thể trọng âm (scripts/verify/verify_stress.py) ---------- */
// Hai từ điển mở ghi trọng âm khác nhau ở cùng một từ gốc: nội dung phải dạy cả hai («cũng nói …»).
const verifyPath = join(ROOT, 'content', '_generated', 'stress-verify.json');
if (existsSync(verifyPath)) {
  const sv = JSON.parse(readFileSync(verifyPath, 'utf8')) as {
    words: Record<string, { kind: string; alt?: string[] }>;
  };
  const corpus = readdirSync(join(ROOT, 'content'), { recursive: true, encoding: 'utf8' })
    .filter((f) => f.endsWith('.json') && !f.startsWith('_generated') && !f.startsWith('schema'))
    .map((f) => readFileSync(join(ROOT, 'content', f), 'utf8').normalize('NFC'))
    .join('\n');
  for (const [w, r] of Object.entries(sv.words)) {
    if (r.kind !== 'variant') continue;
    const missing = (r.alt ?? []).filter((a) => a !== w && !corpus.includes(a.normalize('NFC')));
    if (missing.length)
      warn(
        'content/_generated/stress-verify.json',
        w,
        `biến thể trọng âm: nguồn còn ghi ${missing.join(', ')} — thêm ghi chú «cũng nói …» để dạy cả hai`,
      );
  }
}

/* ---------- 8. trạng thái duyệt ---------- */
let unreviewed = 0;
let reviewedCount = 0;
function checkReview(obj: unknown, file: string, path = '') {
  if (Array.isArray(obj)) obj.forEach((x, i) => checkReview(x, file, `${path}[${i}]`));
  else if (obj && typeof obj === 'object') {
    const o = obj as Record<string, unknown>;
    if ('reviewed' in o) {
      if (o.reviewed === true) {
        reviewedCount++;
        if (!o.reviewer) err(file, path, 'reviewed: true nhưng thiếu reviewer');
      } else unreviewed++;
    }
    for (const [k, v] of Object.entries(o)) checkReview(v, file, path ? `${path}.${k}` : k);
  }
}
for (const u of c.units) checkReview(u.data, u.file);
for (const l of c.lexicons) checkReview(l.data, l.file);
for (const r of c.references) checkReview(r.data, r.file);
for (const pf of c.placements) checkReview(pf.data, pf.file);
for (const e of c.exams) checkReview(e.data, e.file);
for (const st of c.stories) checkReview(st.data, st.file);
if (c.demo) checkReview(c.demo.data, c.demo.file);

/* ---------- Báo cáo ---------- */
const errors = issues.filter((i) => i.level === 'error');
const warnings = issues.filter((i) => i.level === 'warning');
for (const i of issues)
  console.log(
    `${i.level === 'error' ? '✗ LỖI' : '⚠ CẢNH BÁO'}  ${i.file}${i.path ? ` › ${i.path}` : ''}: ${i.message}`,
  );
console.log(
  `\nUnit: ${c.units.length} · truyện: ${c.stories.length} · mục từ điển: ${dict.items.length} · đoạn audio: ${audioItems.length} · ` +
    `đơn vị nội dung chờ duyệt: ${unreviewed}, đã duyệt: ${reviewedCount}`,
);
console.log(`Kết quả: ${errors.length} lỗi, ${warnings.length} cảnh báo.`);
if (errors.length || (strict && warnings.length)) process.exit(1);
