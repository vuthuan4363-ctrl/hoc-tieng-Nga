/**
 * Lược đồ (schema) cho toàn bộ dữ liệu học.
 *
 * - Dùng Zod để kiểm tra lúc build (`npm run validate:content`) và để xuất JSON Schema
 *   (`npm run schema:json` → content/schema/json/*.schema.json) cho trình soạn thảo.
 * - Mã chạy trong trình duyệt chỉ `import type` từ file này, nên Zod KHÔNG vào bundle.
 *
 * Quy ước chung:
 * - Mọi chữ tiếng Nga phải có dấu trọng âm (U+0301) ở từ nhiều âm tiết và dùng ё khi cần.
 * - Mọi đơn vị nội dung có `reviewed` (đã được người duyệt) và `reviewer`.
 *   Nội dung do AI soạn luôn bắt đầu với `reviewed: false, reviewer: null`.
 */
import { z } from 'zod';
import {
  ART_NAMES,
  EXAM_SECTIONS,
  FAST_SUFFIX,
  LEVELS,
  NATURAL_TEMPO,
  fastVoice,
} from './constants';

// Hằng số dùng cả lúc chạy nằm ở ./constants (không phụ thuộc Zod); xuất lại ở đây cho mã build.
export { ART_NAMES, EXAM_SECTIONS, FAST_SUFFIX, LEVELS, NATURAL_TEMPO, fastVoice };
export type { AudioVoice } from './constants';

export type ArtName = (typeof ART_NAMES)[number];

export const levelSchema = z.enum(LEVELS);
export type Level = z.infer<typeof levelSchema>;

/** Giọng đọc TTS đã kiểm tra giấy phép (xem CREDITS.md). */
export const VOICES = ['kseniya', 'xenia', 'baya'] as const;
export const voiceSchema = z.enum(VOICES);
export type Voice = z.infer<typeof voiceSchema>;

const id = z.string().regex(/^[a-z0-9][a-z0-9._-]*$/, 'id chỉ gồm chữ thường Latin, số, dấu . _ -');

/** Văn bản tiếng Nga (có trọng âm). */
const ru = z.string().min(1);
/** Văn bản tiếng Việt. */
const vi = z.string().min(1);

export const reviewSchema = z.object({
  reviewed: z.boolean(),
  reviewer: z.string().nullable(),
  reviewNote: z.string().optional(),
});
export type Review = z.infer<typeof reviewSchema>;

export const exampleSchema = z.object({
  ru,
  vi,
  /** Nghĩa đen, khi bản dịch tự nhiên khác xa cấu trúc tiếng Nga. */
  literal: z.string().optional(),
});
export type Example = z.infer<typeof exampleSchema>;

export const POS = [
  'noun',
  'verb',
  'adj',
  'adv',
  'pron',
  'num',
  'prep',
  'conj',
  'part',
  'interj',
  'phrase',
  'name',
  'pred',
] as const;
export const posSchema = z.enum(POS);
export type Pos = z.infer<typeof posSchema>;

/** Các dạng quan trọng của từ — được kiểm tra chéo bằng pymorphy3 lúc build. */
export const formsSchema = z
  .object({
    genSg: ru.optional(),
    nomPl: ru.optional(),
    genPl: ru.optional(),
    /** Động từ: ngôi 1 số ít, ngôi 2 số ít, ngôi 3 số nhiều (thì hiện tại/tương lai đơn). */
    pres1sg: ru.optional(),
    pres2sg: ru.optional(),
    pres3pl: ru.optional(),
    pastM: ru.optional(),
    pastF: ru.optional(),
    pastPl: ru.optional(),
    /** Tính từ: giống cái, giống trung, số nhiều (cách 1). */
    fem: ru.optional(),
    neut: ru.optional(),
    plural: ru.optional(),
    /** Tính từ: dạng so sánh hơn (быстре́е, лу́чше). */
    comp: ru.optional(),
  })
  .strict();
export type Forms = z.infer<typeof formsSchema>;

/**
 * Bảng 6 cách của danh từ (cách 1…6, có trọng âm): số ít và số nhiều. Dùng cho trò chơi «Chuỗi cách» và thẻ tra từ.
 * Danh từ chỉ có số nhiều (де́ти, часы́) chỉ có `pl`. Được kiểm tra chéo bằng pymorphy3 lúc build.
 */
export const casesSchema = z
  .object({
    sg: z.array(ru).length(6).optional(),
    pl: z.array(ru).length(6).optional(),
  })
  .strict();
export type Cases = z.infer<typeof casesSchema>;

export const entrySchema = z
  .object({
    id,
    /** Dạng từ điển có trọng âm, ví dụ "студе́нт", "меня́ зову́т". */
    ru,
    ipa: z.string().min(1),
    /** Nghĩa tiếng Việt (nhiều nghĩa thì nhiều phần tử). */
    vi: z.array(vi).min(1),
    pos: posSchema,
    gender: z.enum(['m', 'f', 'n', 'pl']).optional(),
    animate: z.boolean().optional(),
    aspect: z.enum(['ipf', 'pf']).optional(),
    /** id của từ cặp thể (động từ). */
    aspectPair: id.optional(),
    forms: formsSchema.optional(),
    cases: casesSchema.optional(),
    /** Ghi chú cách dùng (tiếng Việt). */
    note: z.string().optional(),
    /** Ghi chú cho người Việt: lỗi hay gặp, so sánh với tiếng Việt. */
    viNote: z.string().optional(),
    examples: z.array(exampleSchema).max(3).default([]),
    /** Giọng đọc dùng cho audio của mục này. */
    voice: voiceSchema.optional(),
    tags: z.array(z.string()).default([]),
    ...reviewSchema.shape,
  })
  .strict();
export type Entry = z.infer<typeof entrySchema>;

export const lexiconFileSchema = z
  .object({
    $schema: z.string().optional(),
    level: levelSchema,
    description: z.string(),
    entries: z.array(entrySchema),
  })
  .strict();
export type LexiconFile = z.infer<typeof lexiconFileSchema>;

/* ------------------------------------------------------------------ */
/* Bài tập                                                             */
/* ------------------------------------------------------------------ */

const optionSchema = z
  .object({
    text: z.string().min(1),
    correct: z.boolean(),
    /** Giải thích — bắt buộc cho CẢ đáp án đúng lẫn sai. */
    explain: z.string().min(1),
  })
  .strict();

const trapSchema = z
  .object({
    answer: z.string().min(1),
    explain: z.string().min(1),
  })
  .strict();

/** Văn bản kèm audio. */
const audioTextSchema = z
  .object({
    ru,
    voice: voiceSchema.optional(),
  })
  .strict();
export type AudioText = z.infer<typeof audioTextSchema>;

const exerciseBase = {
  id,
  /** Đề bài bằng tiếng Việt. */
  instruction: z.string().min(1),
  /**
   * Đề bài bằng tiếng Nga (kiểu ТРКИ), có trọng âm. Bỏ trống: lấy theo bảng đề chuẩn
   * (src/lib/taskLang.ts). Hiện theo cấp: A0–A1 dòng nhỏ dưới đề Việt, A2 song ngữ, B1+ chỉ tiếng Nga.
   */
  instructionRu: ru.optional(),
  /** Câu hỏi (prompt) bằng tiếng Nga, dùng như instructionRu. Chỉ có ở dạng bài có prompt. */
  promptRu: ru.optional(),
  skill: z.enum([
    'vocab',
    'grammar',
    'pronunciation',
    'listening',
    'reading',
    'writing',
    'speaking',
  ]),
  /** id điểm ngữ pháp liên quan — dùng để đưa vào ôn tập khi làm sai. */
  grammarPoint: z.string().optional(),
  /** Giải thích chung hiện sau khi trả lời. */
  explain: z.string().optional(),
  difficulty: z.union([z.literal(1), z.literal(2), z.literal(3)]).default(1),
  ...reviewSchema.shape,
};

const gapSchema = z
  .object({
    answers: z.array(z.string().min(1)).min(1),
    /** Có `options` → hiển thị danh sách thả xuống; không có → ô gõ. */
    options: z.array(z.string().min(1)).optional(),
    traps: z.array(trapSchema).default([]),
    hint: z.string().optional(),
    /** Chỉ dùng cho "chia đúng dạng": từ gốc và dạng cần chia. */
    base: z.string().optional(),
    form: z.string().optional(),
  })
  .strict();
export type Gap = z.infer<typeof gapSchema>;

export const exerciseSchema = z.discriminatedUnion('type', [
  z
    .object({
      ...exerciseBase,
      type: z.literal('mcq'),
      prompt: z.string().min(1),
      audio: audioTextSchema.optional(),
      multiple: z.boolean().default(false),
      options: z.array(optionSchema).min(2),
    })
    .strict(),
  z
    .object({
      ...exerciseBase,
      type: z.literal('gap'),
      /** Câu có chỗ trống đánh dấu [[0]], [[1]]… */
      text: z.string().min(1),
      translation: z.string().optional(),
      gaps: z.array(gapSchema).min(1),
    })
    .strict(),
  z
    .object({
      ...exerciseBase,
      type: z.literal('inflect'),
      text: z.string().min(1),
      translation: z.string().optional(),
      gaps: z.array(gapSchema.required({ base: true, form: true })).min(1),
    })
    .strict(),
  z
    .object({
      ...exerciseBase,
      type: z.literal('match'),
      /**
       * Loại cặp, quyết định nhãn cột và lời hướng dẫn cho trình đọc màn hình: meaning (từ ↔ nghĩa tiếng Việt),
       * sound (chữ ↔ âm, cách đọc), pair (hai mục tiếng Nga đi cặp: cứng ↔ mềm, НСВ ↔ СВ, cách 1 ↔ cách 4…).
       * Bỏ trống thì đoán theo dữ liệu (xem matchKind trong src/lib/explain.ts).
       */
      kind: z.enum(['meaning', 'sound', 'pair']).optional(),
      pairs: z
        .array(z.object({ left: z.string().min(1), right: z.string().min(1) }).strict())
        .min(3),
    })
    .strict(),
  z
    .object({
      ...exerciseBase,
      type: z.literal('order-words'),
      /** Câu đúng chuẩn; các từ được tách theo khoảng trắng rồi xáo trộn. */
      sentence: ru,
      /** Các trật tự khác cũng chấp nhận. */
      alternatives: z.array(ru).default([]),
      translation: vi,
    })
    .strict(),
  z
    .object({
      ...exerciseBase,
      type: z.literal('order-paragraph'),
      /** Các câu theo đúng thứ tự. */
      items: z.array(ru).min(3),
      translation: z.array(vi).optional(),
    })
    .strict(),
  z
    .object({
      ...exerciseBase,
      type: z.literal('dictation'),
      audio: audioTextSchema,
      answers: z.array(z.string().min(1)).min(1),
    })
    .strict(),
  z
    .object({
      ...exerciseBase,
      type: z.literal('listen-choose'),
      audio: audioTextSchema,
      prompt: z.string().min(1),
      options: z.array(optionSchema).min(2),
    })
    .strict(),
  z
    .object({
      ...exerciseBase,
      type: z.literal('stress'),
      /** Các từ có dấu trọng âm đúng; người học bấm vào nguyên âm được nhấn. */
      words: z.array(ru).min(1),
    })
    .strict(),
  z
    .object({
      ...exerciseBase,
      type: z.literal('minimal-pair'),
      pair: z.tuple([ru, ru]),
      /** Từ nào được phát (0 hoặc 1). */
      play: z.union([z.literal(0), z.literal(1)]),
      explainPair: z.string().min(1),
    })
    .strict(),
  z
    .object({
      ...exerciseBase,
      type: z.literal('translate'),
      /** Câu tiếng Việt cần dịch sang tiếng Nga. */
      prompt: vi,
      answers: z.array(ru).min(1),
      traps: z.array(trapSchema).default([]),
    })
    .strict(),
  z
    .object({
      ...exerciseBase,
      type: z.literal('fix-error'),
      /** Câu có lỗi; các từ tách bằng khoảng trắng. */
      sentence: ru,
      errorIndex: z.number().int().min(0),
      corrections: z.array(ru).min(1),
      translation: vi,
    })
    .strict(),
  z
    .object({
      ...exerciseBase,
      type: z.literal('aspect'),
      text: z.string().min(1),
      translation: z.string().optional(),
      gaps: z
        .array(
          z
            .object({
              ipf: ru,
              pf: ru,
              answer: z.enum(['ipf', 'pf']),
              explainIpf: z.string().min(1),
              explainPf: z.string().min(1),
            })
            .strict(),
        )
        .min(1),
    })
    .strict(),
  z
    .object({
      ...exerciseBase,
      type: z.literal('transform'),
      source: ru,
      /** Yêu cầu biến đổi, ví dụ "Chuyển sang câu bị động". */
      task: z.string().min(1),
      answers: z.array(ru).min(1),
      traps: z.array(trapSchema).default([]),
    })
    .strict(),
  z
    .object({
      ...exerciseBase,
      type: z.literal('reading-tf'),
      text: ru,
      translation: z.string().optional(),
      statements: z
        .array(
          z
            .object({
              text: z.string().min(1),
              answer: z.enum(['true', 'false', 'ni']),
              explain: z.string().min(1),
            })
            .strict(),
        )
        .min(1),
    })
    .strict(),
  z
    .object({
      ...exerciseBase,
      type: z.literal('writing'),
      prompt: z.string().min(1),
      sample: ru,
      sampleTranslation: vi,
      criteria: z.array(z.string().min(1)).min(2),
      minWords: z.number().int().min(1).optional(),
    })
    .strict(),
]);
export type Exercise = z.infer<typeof exerciseSchema>;
export type ExerciseType = Exercise['type'];
export const EXERCISE_TYPES: readonly ExerciseType[] = [
  'mcq',
  'gap',
  'inflect',
  'match',
  'order-words',
  'order-paragraph',
  'dictation',
  'listen-choose',
  'stress',
  'minimal-pair',
  'translate',
  'fix-error',
  'aspect',
  'transform',
  'reading-tf',
  'writing',
];

/* ------------------------------------------------------------------ */
/* Unit                                                                */
/* ------------------------------------------------------------------ */

/** Khối nội dung trong phần giải thích (ngữ pháp, phát âm, văn hoá…). */
export const blockSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('p'), text: z.string().min(1) }).strict(),
  z.object({ kind: z.literal('h'), text: z.string().min(1) }).strict(),
  z
    .object({
      kind: z.literal('table'),
      caption: z.string().min(1),
      head: z.array(z.string()),
      rows: z.array(z.array(z.string())).min(1),
    })
    .strict(),
  z.object({ kind: z.literal('examples'), items: z.array(exampleSchema).min(1) }).strict(),
  z
    .object({
      kind: z.literal('note'),
      tone: z.enum(['info', 'warn', 'vi']),
      title: z.string().min(1),
      text: z.string().min(1),
    })
    .strict(),
  z.object({ kind: z.literal('list'), items: z.array(z.string().min(1)).min(1) }).strict(),
  z
    .object({
      /** Sơ đồ đơn giản dạng các hộp nối bằng mũi tên. */
      kind: z.literal('diagram'),
      caption: z.string().min(1),
      steps: z.array(z.string().min(1)).min(2),
    })
    .strict(),
]);
export type Block = z.infer<typeof blockSchema>;

export const speakerSchema = z
  .object({
    id,
    name: ru,
    /** Mô tả ngắn bằng tiếng Việt. */
    role: z.string().min(1),
    voice: voiceSchema,
  })
  .strict();

export const dialogueLineSchema = z
  .object({
    speaker: id,
    ru,
    vi,
    literal: z.string().optional(),
    /** Ghi chú cảnh mới (hiện trước câu này), ví dụ "Ngoài hành lang". */
    sceneNote: z.string().optional(),
  })
  .strict();

/**
 * Một tình huống của trò «Động từ chuyển động» (CLAUDE.md mục 7): hình minh hoạ đường đi
 * (`route` × `mode`) và một câu có chỗ trống [[0]]; người học chọn động từ đúng.
 */
export const MOTION_ROUTES = [
  'one',
  'round',
  'habit',
  'around',
  // Động từ có tiền tố (A2-16, A2-17).
  'setoff',
  'arrive',
  'leave',
  'enter',
  'exit',
  'dropin',
  'reach',
  'cross',
  // Tiền tố B1 (B1-09…B1-11).
  'pass',
  'circle',
  'approach',
  'away',
  // с-…-ся, раз-…-ся (B1-12).
  'gather',
  'scatter',
] as const;
export const MOTION_MODES = [
  'foot',
  'vehicle',
  'air',
  'water',
  'run',
  'carry',
  'lead',
  'cargo',
] as const;
export const motionRoundSchema = z
  .object({
    id,
    /**
     * one: một hướng, đang đi tới đích; round: đi rồi về; habit: nhiều lần; around: qua lại, không có đích.
     * Có tiền tố: setoff по- (lên đường), arrive при- (đến nơi), leave у- (rời đi), enter в- (vào trong),
     * exit вы- (ra ngoài), dropin за- (ghé qua), reach до- (đến tận), cross пере- (đi qua, sang bên kia).
     * B1: pass про- (đi ngang qua, không dừng), circle об- (đi vòng quanh vật cản), approach под- (tới sát gần),
     * away от- (rời ra xa một chút).
     */
    route: z.enum(MOTION_ROUTES),
    /** Cách di chuyển, vẽ thành biểu tượng ở điểm xuất phát. */
    mode: z.enum(MOTION_MODES),
    text: z.string().min(1),
    translation: vi,
    /** id mục từ của động từ đúng — để thêm vào ôn tập khi làm sai. */
    verb: id,
    difficulty: z.union([z.literal(1), z.literal(2), z.literal(3)]),
    options: z.array(optionSchema).min(2).max(4),
    ...reviewSchema.shape,
  })
  .strict();
export type MotionRound = z.infer<typeof motionRoundSchema>;

/**
 * Trò «Hội thoại nhập vai» (CLAUDE.md mục 7): hội thoại rẽ nhánh trong một tình huống đời sống.
 * Người học đóng một vai, nghe câu của nhân vật kia rồi chọn câu trả lời; mỗi lựa chọn có lời giải thích.
 * - `best`: câu hay nhất ở tình huống này; `ok`: dùng được nhưng kém tự nhiên hoặc kém lịch sự hơn;
 *   `wrong`: sai ngữ pháp, sai nghĩa hoặc không hợp tình huống.
 * - `next` trỏ tới lượt tiếp theo. Lựa chọn `wrong` không có `next` thì người học chọn lại ở lượt đó.
 * - Lượt không có lựa chọn là lượt kết thúc.
 */
export const ROLEPLAY_VERDICTS = ['best', 'ok', 'wrong'] as const;
export const roleplayChoiceSchema = z
  .object({
    ru,
    vi,
    verdict: z.enum(ROLEPLAY_VERDICTS),
    /** Vì sao hay, vì sao kém, vì sao sai — hiện sau khi chọn. */
    explain: vi,
    next: id.optional(),
  })
  .strict();
export const roleplayTurnSchema = z
  .object({
    id,
    /** Câu của nhân vật kia. */
    ru,
    vi,
    choices: z.array(roleplayChoiceSchema).max(4).default([]),
  })
  .strict();
export const roleplaySceneSchema = z
  .object({
    id,
    titleRu: ru,
    titleVi: vi,
    /** Bối cảnh và vai của người học, một hai câu tiếng Việt. */
    setting: vi,
    partner: z
      .object({ name: ru, /** Vai của nhân vật kia, tiếng Việt. */ role: vi, voice: voiceSchema })
      .strict(),
    /** Giọng đọc câu trả lời của người học (khác giọng nhân vật kia). */
    voice: voiceSchema,
    start: id,
    turns: z.array(roleplayTurnSchema).min(3),
    ...reviewSchema.shape,
  })
  .strict();
export type RoleplayChoice = z.infer<typeof roleplayChoiceSchema>;
export type RoleplayTurn = z.infer<typeof roleplayTurnSchema>;
export type RoleplayScene = z.infer<typeof roleplaySceneSchema>;
export type MotionRoute = (typeof MOTION_ROUTES)[number];
export type MotionMode = (typeof MOTION_MODES)[number];

/**
 * «Nghe tốc độ tự nhiên»: hội thoại ngắn dùng lại từ của Unit, đọc nhanh như ngoài đời, có nuốt âm.
 * `ru` là bản chuẩn (hiện trên màn hình, kiểm từ điển và trọng âm); `say` là bản «nói» đưa vào giọng máy
 * (здра́сте, щас, чё…), chỉ kiểm trọng âm. Audio đọc nhanh hơn giọng bài học (×1.2, xem build-audio).
 */
export const naturalLineSchema = z
  .object({
    speaker: id,
    ru,
    /** Bản «nói» cho giọng máy; bỏ trống khi câu không có chỗ nuốt âm. */
    say: ru.optional(),
    vi,
  })
  .strict();
export const reductionSchema = z
  .object({
    /** Cách nói rút gọn, viết như nghe thấy (щас). */
    spoken: ru,
    /** Dạng chuẩn (сейча́с). */
    standard: ru,
    /** Giải thích ngắn bằng tiếng Việt. */
    note: z.string().min(1).optional(),
  })
  .strict();
export const naturalListeningSchema = z
  .object({
    title: z.string().min(1),
    intro: vi,
    speakers: z.array(speakerSchema).min(2),
    lines: z.array(naturalLineSchema).min(4).max(8),
    reductions: z.array(reductionSchema).min(1),
    /** Câu hỏi hiểu (2–3 câu, thường là listen-choose / mcq). */
    exercises: z.array(exerciseSchema).min(2).max(4),
    /**
     * Chép chính tả một cụm bị nuốt âm: nghe bản «nói» (say, giọng đọc nhanh), viết lại dạng chuẩn.
     * Giao diện dựng thành bài dictation id `<unit>.nat.d` (src/lib/natural.ts).
     */
    dictation: z
      .object({
        say: ru,
        answers: z.array(ru).min(1),
        explain: z.string().min(1),
        voice: voiceSchema.optional(),
      })
      .strict(),
    ...reviewSchema.shape,
  })
  .strict();
export type NaturalListening = z.infer<typeof naturalListeningSchema>;

const section = <T extends z.ZodRawShape>(shape: T) =>
  z.object({ title: z.string().min(1), ...shape, ...reviewSchema.shape }).strict();

export const unitSchema = z
  .object({
    $schema: z.string().optional(),
    id,
    level: levelSchema,
    order: z.number().int().min(1),
    /** Tên tiếng Nga và tiếng Việt. */
    titleRu: ru,
    titleVi: vi,
    minutes: z.number().int().min(15).max(90),
    topics: z.array(z.string()).min(1),
    /** Minh hoạ SVG của Unit (đầu trang Unit, thẻ «Bài tiếp theo» ở trang chủ). */
    art: z.enum(ART_NAMES),
    /** 1. Mục tiêu: 3–5 câu "Sau bài này bạn có thể…". */
    goals: z.array(z.string().min(1)).min(3).max(5),
    /** 2. Từ mới: 10–25 mục. */
    vocab: z.array(entrySchema).min(10).max(25),
    /** 3. Hội thoại mở đầu. */
    dialogue: section({
      situation: z.string().min(1),
      speakers: z.array(speakerSchema).min(1),
      lines: z.array(dialogueLineSchema).min(4),
    }),
    /** 4. Ngữ pháp. */
    grammar: z
      .array(
        section({
          id,
          summary: z.string().min(1),
          blocks: z.array(blockSchema).min(1),
          /** Mục "So với tiếng Việt" (bắt buộc). */
          compareVi: z.array(z.string().min(1)).min(1),
        }),
      )
      .min(1),
    /** 5. Phát âm. */
    pronunciation: section({
      id,
      blocks: z.array(blockSchema).min(1),
      drill: z
        .array(
          audioTextSchema.extend({
            vi: z.string().optional(),
            /**
             * Ngữ điệu mẫu: mỗi cụm ngữ điệu (синта́гма) một mục, theo thứ tự trong câu — từ mang tâm
             * ngữ điệu (viết như trong câu, có trọng âm) và loại ИК. ИК-5 cần hai mục liền nhau: từ lên
             * giọng rồi từ hạ giọng. Dùng lúc build để chỉnh cao độ audio giọng máy theo mẫu
             * (scripts/verify/intonation.py) và kiểm lại bằng cách đo F0.
             */
            ik: z
              .array(z.object({ word: ru, type: z.number().int().min(1).max(5) }).strict())
              .min(1)
              .optional(),
          }),
        )
        .min(3),
      exercises: z.array(id).min(1),
    }),
    /** 6. Luyện tập: 15–40 bài, thứ tự từ dễ đến khó. */
    practice: z.array(exerciseSchema).min(15).max(40),
    /** 7. Nghe. */
    listening: section({
      intro: z.string().min(1),
      audio: z.array(audioTextSchema).min(1),
      translation: z.string().min(1),
      exercises: z.array(exerciseSchema).min(2),
      /** «Nghe tốc độ tự nhiên» (từ B1): chỉ mở sau khi học xong từ của Unit (DECISIONS mục 77). */
      natural: naturalListeningSchema.optional(),
    }),
    /** 8. Nói: shadowing + tự ghi âm. */
    speaking: section({
      intro: z.string().min(1),
      lines: z.array(audioTextSchema.extend({ vi })).min(3),
      tasks: z.array(z.string().min(1)).min(1),
    }),
    /** 9. Viết. */
    writing: section({
      exercises: z.array(exerciseSchema).min(1),
    }),
    /** 10. Văn hoá. */
    culture: section({
      blocks: z.array(blockSchema).min(1),
    }),
    /** 11. Tổng kết + bài kiểm tra cuối Unit (đạt ≥ passPercent mới mở Unit sau). */
    summary: section({
      table: z
        .object({ head: z.array(z.string()), rows: z.array(z.array(z.string())).min(1) })
        .strict(),
      passPercent: z.number().int().min(50).max(100).default(80),
      test: z.array(exerciseSchema).min(8),
    }),
    /** Tình huống cho trò «Động từ chuyển động» (chỉ các Unit về động từ chuyển động). */
    motion: z.array(motionRoundSchema).optional(),
    /** Kịch bản cho trò «Hội thoại nhập vai» (Unit có tình huống giao tiếp phù hợp). */
    roleplay: z.array(roleplaySceneSchema).optional(),
    ...reviewSchema.shape,
  })
  .strict();
export type Unit = z.infer<typeof unitSchema>;
export type Speaker = z.infer<typeof speakerSchema>;
export type DialogueLine = z.infer<typeof dialogueLineSchema>;

/** Thư viện mẫu cho mọi dạng bài tập (trang #/demo). */
export const demoFileSchema = z
  .object({
    $schema: z.string().optional(),
    title: z.string(),
    description: z.string(),
    exercises: z.array(exerciseSchema).min(1),
  })
  .strict();
export type DemoFile = z.infer<typeof demoFileSchema>;

/* ------------------------------------------------------------------ */
/* Bảng tra nhanh                                                      */
/* ------------------------------------------------------------------ */

export const referenceFileSchema = z
  .object({
    $schema: z.string().optional(),
    sections: z
      .array(
        z
          .object({
            id,
            title: z.string().min(1),
            intro: z.string().min(1),
            blocks: z.array(blockSchema).min(1),
            ...reviewSchema.shape,
          })
          .strict(),
      )
      .min(1),
  })
  .strict();
export type ReferenceFile = z.infer<typeof referenceFileSchema>;

/* ------------------------------------------------------------------ */
/* content/config/level-hours.json — số giờ học ước tính cho mỗi cấp    */
/* ------------------------------------------------------------------ */

export const levelHoursSchema = z
  .object({
    version: z.number().int().positive(),
    /** Luôn true: đây là ước tính, giao diện phải nói rõ. */
    estimate: z.literal(true),
    multiplier: z.number().positive(),
    /** Nguồn công khai (chi tiết ở docs/CURRICULUM.md). */
    sources: z.array(z.string().min(20)).min(1),
    method: z.string().min(20),
    /** Số giờ để đi từ cấp liền trước đến hết cấp này. */
    hours: z.object(
      Object.fromEntries(LEVELS.map((l) => [l, z.number().positive()])) as Record<
        Level,
        z.ZodNumber
      >,
    ),
  })
  .strict();
export type LevelHours = z.infer<typeof levelHoursSchema>;

/* ------------------------------------------------------------------ */
/* content/placement/<level>.json — ngân hàng câu hỏi test xếp lớp      */
/* ------------------------------------------------------------------ */

export const PLACEMENT_SKILLS = ['vocab', 'grammar', 'reading', 'listening'] as const;
/** Số câu tối thiểu mỗi cấp và mỗi kỹ năng trong một cấp (CLAUDE.md mục 15.1). */
export const PLACEMENT_MIN_PER_LEVEL = 40;
export const PLACEMENT_MIN_PER_SKILL = 8;

export const placementQuestionSchema = z
  .object({
    id,
    skill: z.enum(PLACEMENT_SKILLS),
    /** Câu hỏi hoặc yêu cầu (tiếng Việt, có thể kèm từ Nga). Dùng ___ cho chỗ trống. */
    prompt: z.string().min(1),
    /** Câu hỏi bằng tiếng Nga (có trọng âm); bỏ trống thì lấy theo mẫu chuẩn (src/lib/taskLang.ts). */
    promptRu: ru.optional(),
    /** Đoạn văn tiếng Nga cho câu đọc hiểu. */
    text: ru.optional(),
    /** Câu nghe: văn bản được đọc (có audio sinh sẵn). Văn bản KHÔNG hiện cho người học. */
    audio: z.object({ ru, voice: voiceSchema.optional() }).strict().optional(),
    options: z
      .array(z.object({ text: z.string().min(1), correct: z.boolean() }).strict())
      .min(3)
      .max(4),
    /** Giải thích đáp án — hiện khi xem lại bài sau khi xong test. */
    explain: vi,
    ...reviewSchema.shape,
  })
  .strict();
export type PlacementQuestion = z.infer<typeof placementQuestionSchema>;

export const placementFileSchema = z
  .object({
    $schema: z.string().optional(),
    level: levelSchema,
    description: z.string(),
    questions: z.array(placementQuestionSchema).min(1),
  })
  .strict();
export type PlacementFile = z.infer<typeof placementFileSchema>;

/** Câu hỏi đã biên dịch (public/data/common/placement.json). */
export type PlacementItem = Omit<
  PlacementQuestion,
  'reviewed' | 'reviewer' | 'reviewNote' | 'audio'
> & {
  level: Level;
  audio?: { ru: string; voice: Voice };
};

/* ------------------------------------------------------------------ */
/* content/exam/<level>.json — bài thi thử cuối cấp theo định dạng ТРКИ  */
/* ------------------------------------------------------------------ */

/** Các phần thi theo thứ tự cố định của ТРКИ. */
export type ExamSectionId = (typeof EXAM_SECTIONS)[number];

/** Một nhiệm vụ nói (tự chấm): tình huống, câu trả lời mẫu có audio, tiêu chí tự chấm. */
export const examSpeakingTaskSchema = z
  .object({
    id,
    /** Yêu cầu bằng tiếng Việt. */
    prompt: vi,
    /** Câu hỏi của giám khảo (đọc bằng audio) — tuỳ chọn. */
    question: audioTextSchema.optional(),
    /** Câu trả lời mẫu. */
    sample: z.array(audioTextSchema.extend({ vi })).min(1),
    criteria: z.array(z.string().min(1)).min(2),
    ...reviewSchema.shape,
  })
  .strict();
export type ExamSpeakingTask = z.infer<typeof examSpeakingTaskSchema>;

export const examSectionSchema = z
  .object({
    id: z.enum(EXAM_SECTIONS),
    title: z.string().min(1),
    /** Thời gian gợi ý (phút) — chỉ để tham khảo, app không đếm ngược. */
    minutes: z.number().int().min(5).max(120),
    intro: z.string().min(1),
    /** Bài tập chấm tự động (hoặc bài viết tự chấm). Phần nói dùng `speaking`. */
    exercises: z.array(exerciseSchema).default([]),
    speaking: z.array(examSpeakingTaskSchema).default([]),
    ...reviewSchema.shape,
  })
  .strict();
export type ExamSection = z.infer<typeof examSectionSchema>;

export const examFileSchema = z
  .object({
    $schema: z.string().optional(),
    id,
    level: levelSchema,
    titleRu: ru,
    titleVi: vi,
    description: z.string().min(1),
    /** Ngưỡng đạt cho MỖI phần (phần trăm). */
    passPercent: z.number().int().min(50).max(100),
    sections: z.array(examSectionSchema).length(EXAM_SECTIONS.length),
    ...reviewSchema.shape,
  })
  .strict();
export type ExamFile = z.infer<typeof examFileSchema>;

/** Điểm ngữ pháp mà câu trong đề kiểm tra (thêm vào lúc build: trang kết quả gom câu sai theo điểm). */
export interface ExamPointInfo {
  title: string;
  unitId: string;
  unitTitle: string;
}
/** Bài thi thử như app tải về (`public/data/<cấp>/exam.json`). */
export type ExamData = ExamFile & { points?: Record<string, ExamPointInfo> };

/* ------------------------------------------------------------------ */
/* Thư viện đọc (content/library/<cấp>/<id>.json)                      */
/* ------------------------------------------------------------------ */

/** Nguồn của truyện: tự soạn, hoặc tác phẩm đã hết bản quyền (phải ghi rõ ấn bản và có trong CREDITS.md). */
export const storySourceSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('self') }).strict(),
  z
    .object({
      kind: z.literal('public-domain'),
      /** Tác giả, viết bằng tiếng Nga có trọng âm (ví dụ «Лев Толсто́й»). */
      author: ru,
      /** Tên tác phẩm gốc, tiếng Nga. */
      work: ru,
      /**
       * Nơi lấy văn bản: ấn bản (cũng phải hết bản quyền) hoặc trang lưu trữ văn bản hết bản quyền, ghi đúng như trang
       * nguồn cho biết. Tiếng Việt hoặc Latin.
       */
      edition: z.string().min(1),
      /** Năm in lần đầu của tác phẩm. */
      year: z.number().int().min(1700).max(1960),
      /** Địa chỉ cố định của bản đã lấy (ví dụ bản lưu oldid trên Wikisource). Chỉ hiển thị dạng chữ, app không gọi tới. */
      url: z.string().url().optional(),
      /** Đã sửa gì so với ấn bản: chuyển chính tả cũ sang mới, rút gọn, thêm trọng âm… */
      note: z.string().min(1),
    })
    .strict(),
]);
export type StorySource = z.infer<typeof storySourceSchema>;

export const storyParagraphSchema = z
  .object({
    ru,
    vi,
    /** Nghĩa đen hoặc ghi chú dịch, khi bản dịch tự nhiên khác xa câu gốc. */
    note: z.string().min(1).optional(),
    voice: voiceSchema.optional(),
  })
  .strict();

/** Dạng bài tập dùng được cho câu hỏi đọc hiểu của truyện. */
export const STORY_QUESTION_TYPES = ['mcq', 'reading-tf', 'order-paragraph', 'translate'] as const;

export const storyFileSchema = z
  .object({
    $schema: z.string().optional(),
    /** Bắt đầu bằng «lib-», trùng tên file. */
    id: z
      .string()
      .regex(/^lib-[a-z0-9-]+$/, 'id truyện có dạng lib-<tên>, chữ thường Latin, số, -'),
    level: levelSchema,
    /** Thứ tự trong cấp. */
    order: z.number().int().min(1),
    titleRu: ru,
    titleVi: vi,
    /** Một câu giới thiệu bằng tiếng Việt, không lộ kết truyện. */
    summary: vi,
    /** Truyện mở khi Unit này đã đạt (người học vẫn có thể «đọc trước»). */
    after: id,
    minutes: z.number().int().min(3).max(30),
    source: storySourceSchema,
    /** Giọng đọc mặc định của cả truyện (đoạn có thể đặt riêng). */
    voice: voiceSchema.optional(),
    paragraphs: z.array(storyParagraphSchema).min(3).max(40),
    /** Chú giải từ khó chưa học (đặc biệt trong tác phẩm gốc). */
    glossary: z.array(z.object({ ru, vi }).strict()).default([]),
    questions: z.array(exerciseSchema).min(3).max(10),
    ...reviewSchema.shape,
  })
  .strict();
export type StoryFile = z.infer<typeof storyFileSchema>;

/* ------------------------------------------------------------------ */
/* Dữ liệu đã biên dịch (public/data) — dùng ở runtime                 */
/* ------------------------------------------------------------------ */

export interface CatalogUnit {
  id: string;
  level: Level;
  order: number;
  titleRu: string;
  titleVi: string;
  minutes: number;
  topics: string[];
  art: ArtName;
  vocabCount: number;
  exerciseCount: number;
}

export interface CatalogStory {
  id: string;
  level: Level;
  order: number;
  titleRu: string;
  titleVi: string;
  summary: string;
  after: string;
  minutes: number;
  /** Số từ tiếng Nga của truyện. */
  words: number;
  source: 'self' | 'public-domain';
}

export interface CatalogLevel {
  id: Level;
  title: string;
  exam: string;
  canDo: string;
  vocabTarget: number;
  /** Cấp có bài thi thử (public/data/<level>/exam.json). */
  mockExam?: boolean;
  /** Số Unit dự kiến của cấp (0 = chưa lên danh sách). Ít Unit hơn số này = nội dung đang bổ sung. */
  unitsPlanned: number;
  units: CatalogUnit[];
  /** Truyện trong thư viện đọc của cấp (catalog cũ không có). */
  stories?: CatalogStory[];
}

/**
 * public/data/<level>/audio.json — audio của từng Unit (khoá = id Unit) và của bài thi thử (khoá = `<cấp>-exam`).
 * Mở một Unit thì app tải nền đúng danh sách này; không tải trước audio của cả cấp.
 */
export type LevelAudioManifest = Record<string, { files: string[]; bytes: number }>;

export interface Catalog {
  version: string;
  builtAt: string;
  levels: CatalogLevel[];
  /** Số giờ học ước tính cho mỗi cấp (content/config/level-hours.json). */
  levelHours: LevelHours;
  /**
   * File dữ liệu (`data/…`) của từng cấp — để biết cấp nào có từ điển, bảng tra, thi thử… Danh sách đầy đủ
   * kèm audio, dùng để tải trước cho học offline, nằm ở `data/<cấp>/files.json`.
   */
  files: Partial<Record<Level, string[]>>;
  /**
   * Khoá audio (tên file không đuôi) có bản thu người thật trong public/audio/human/.
   * Trình phát ưu tiên các file này thay cho giọng máy.
   */
  humanAudio: string[];
  /** Số đơn vị nội dung đã kiểm chứng tự động / tổng số (catalog cũ không có). */
  autoVerified?: { total: number; ok: number };
}

/** Một đoạn audio trong danh sách nghe duyệt (#/admin/audio). */
export interface AudioIndexItem {
  key: string;
  bucket: string;
  voice: string;
  text: string;
  /** Nơi dùng đoạn này, ví dụ "vocab.moj", "dialogue", "a1-02.p11". */
  where: string;
  human: boolean;
  /** Kiểm phát âm bằng Whisper: điểm giống văn bản (0..1), đạt hay không, câu máy nghe được. */
  asr?: { ok: boolean; score: number; heard?: string };
  /** Câu luyện ngữ điệu: đạt mẫu ИК khi đo F0 không, lý do không đạt. */
  ik?: { ok: boolean; fails: string[] };
  /** Bản thu người thật lấy từ Wikimedia Commons / Lingua Libre: tác giả, giấy phép, nguồn. */
  credit?: { author: string; license: string; source: string };
}

/** public/data/common/audio-credits.json — ghi công từng bản thu người thật lấy từ Commons. */
export interface AudioCredit {
  text: string;
  file: string;
  author: string;
  license: string;
  source: string;
}

/** Nhóm audio theo Unit (hoặc từ điển cấp, test xếp lớp, thư viện bài tập). */
export interface AudioIndexGroup {
  id: string;
  title: string;
  items: AudioIndexItem[];
}

/** Một cách phân tích hình thái của một dạng từ (sinh bằng pymorphy3). */
export interface MorphParse {
  /** id mục từ điển nếu khớp, null nếu chưa có trong từ điển. */
  entry: string | null;
  lemma: string;
  /** Các grammeme OpenCorpora, ví dụ ["NOUN","masc","sing","gent"]. */
  tags: string[];
}

/** Bảng tra dạng biến đổi → từ gốc của một cấp. */
export type MorphTable = Record<string, MorphParse[]>;

export interface DictEntry extends Entry {
  level: Level;
  /** Unit đã giới thiệu từ này (nếu có). */
  unit: string | null;
  /** Khoá tìm kiếm tiếng Nga: dạng từ điển + mọi dạng biến đổi đã gặp (không trọng âm, ё→е). */
  keys: string[];
  /** Nghĩa tiếng Việt không dấu, chữ thường — để tìm kiếm không dấu. */
  viKey: string;
}

/** Một mục trong danh sách duyệt nội dung (#/admin/review). */
export interface ReviewItem {
  id: string;
  file: string;
  path: string;
  kind: string;
  title: string;
  reviewed: boolean;
  reviewer: string | null;
  /** Kiểm chứng tự động (trọng âm đối chiếu từ điển mở, audio Whisper, ngữ điệu F0); xem docs/VERIFY.md. */
  auto?: { ok: boolean; notes: string[] };
}

/** Một câu trong mẫu duyệt (#/admin/review, chế độ «Duyệt mẫu»; PLAN-B1 mục 8.3). */
export interface ReviewSampleItem {
  /** Băm ngắn của câu (bỏ trọng âm): giữ nguyên khi câu không đổi. */
  id: string;
  block: string;
  ru: string;
  vi?: string;
  /** Vì sao vào mẫu: Unit đầu khối, đề thi thử, máy đánh dấu, hoặc lấy ngẫu nhiên. */
  reason: 'first-unit' | 'exam' | 'flag' | 'random';
  /** Lời nhắc của bước kiểm máy (khi reason = flag). */
  flagNotes?: string[];
  /** file#đường dẫn của lần xuất hiện đầu tiên. */
  source: string;
}

export interface ReviewSampleBlock {
  id: string;
  level: string;
  title: string;
  /** Số câu của khối và số câu trong mẫu. */
  total: number;
  sampled: number;
}

export interface ReviewSampleFile {
  seed: string;
  rate: number;
  maxSeriousPer100: number;
  blocks: ReviewSampleBlock[];
  items: ReviewSampleItem[];
}
