/**
 * Logic thuần cho trò chơi (CLAUDE.md mục 7): chỉ dùng từ của những bài người học đã học,
 * có ba mức độ khó. Không phụ thuộc giao diện để có unit test.
 */
import type {
  Cases,
  Entry,
  Level,
  MotionRound,
  RoleplayChoice,
  RoleplayScene,
  RoleplayTurn,
  Unit,
} from '../../content/schema';
import { gradeText, type TextGrade } from './grading';
import { countVowels, stressedVowelIndex, stripStress } from './russian';
import type { UnitProgress } from './storage/types';

export type GameId = 'match' | 'listen' | 'stress' | 'cases' | 'motion' | 'roleplay';
export type Difficulty = 'easy' | 'medium' | 'hard';

export const GAME_IDS: GameId[] = ['match', 'listen', 'stress', 'cases', 'motion', 'roleplay'];

export interface GameWord {
  id: string;
  ru: string;
  vi: string;
  unitId: string;
  level: Level;
  voice?: string;
  /** Bảng 6 cách (chỉ danh từ có bảng) — cho «Chuỗi cách». */
  cases?: Cases;
  /** Tình huống của «Động từ chuyển động» (khi đó `ru` là câu đã điền đáp án, `vi` là bản dịch). */
  motion?: MotionRound;
  /** Kịch bản «Hội thoại nhập vai» (khi đó `ru`, `vi` là tên kịch bản). */
  roleplay?: RoleplayScene;
  /** id mục từ để thêm vào ôn tập, khi khác `id` (tình huống → động từ đúng). */
  entryId?: string;
}

/** Số từ tối thiểu để chơi được từng trò. */
export const MIN_WORDS: Record<GameId, number> = {
  match: 4,
  listen: 4,
  stress: 4,
  cases: 3,
  motion: 4,
  roleplay: 1,
};

/** Cấu hình theo độ khó. */
export const SETTINGS = {
  match: {
    easy: { pairs: 4, rounds: 2 },
    medium: { pairs: 5, rounds: 3 },
    hard: { pairs: 6, rounds: 3 },
  },
  listen: { easy: { rounds: 6 }, medium: { rounds: 8 }, hard: { rounds: 10 } },
  stress: { easy: { rounds: 8 }, medium: { rounds: 10 }, hard: { rounds: 12 } },
  /** Chuỗi cách: dễ = số ít, chọn đáp án; vừa = số ít, gõ; khó = số nhiều, gõ. */
  cases: {
    easy: { nouns: 3, number: 'sg', input: 'choice' },
    medium: { nouns: 3, number: 'sg', input: 'type' },
    hard: { nouns: 3, number: 'pl', input: 'type' },
  },
  /** Động từ chuyển động: số tình huống và độ khó tối đa của tình huống được chọn. */
  motion: {
    easy: { rounds: 6, maxDifficulty: 1 },
    medium: { rounds: 8, maxDifficulty: 2 },
    hard: { rounds: 10, maxDifficulty: 3 },
  },
} as const;

/** Một Unit được tính là «đã học từ» khi đã xong phần Từ mới hoặc đã qua bài kiểm tra. */
export function unitLearned(p: UnitProgress | undefined): boolean {
  return !!p && (p.passed || p.done.includes('vocab'));
}

/** Gom từ của các Unit đã học (giữ thứ tự Unit; bỏ trùng theo dạng chữ). */
export function learnedWords(units: Unit[], progress: UnitProgress[]): GameWord[] {
  const byId = new Map(progress.map((p) => [p.unitId, p]));
  const seen = new Set<string>();
  const out: GameWord[] = [];
  for (const u of units) {
    if (!unitLearned(byId.get(u.id))) continue;
    for (const e of u.vocab) {
      const key = stripStress(e.ru).toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(toGameWord(e, u));
    }
  }
  return out;
}

function toGameWord(e: Entry, u: Unit): GameWord {
  const w: GameWord = { id: e.id, ru: e.ru, vi: e.vi[0]!, unitId: u.id, level: u.level };
  if (e.voice) w.voice = e.voice;
  if (e.cases) w.cases = e.cases;
  return w;
}

const isSingle = (w: GameWord) => !/[\s-]/.test(stripStress(w.ru));

/**
 * Từ dùng được cho từng trò và độ khó.
 * - Ghép cặp: dễ = từ của Unit gần nhất (tối đa 2 Unit), vừa = mọi từ đã học, khó = ưu tiên cụm từ dài.
 * - Nghe và gõ: dễ = từ ngắn (≤ 5 chữ), vừa = từ đơn, khó = cả cụm từ.
 * - Săn trọng âm: từ đơn ≥ 2 âm tiết, không có ё (ё luôn nhấn — quá dễ);
 *   dễ = 2 âm tiết, vừa = 2–3, khó = ≥ 3.
 * - Chuỗi cách: danh từ có bảng cách số ít (dễ, vừa) hoặc số nhiều (khó).
 */
export function eligible(all: GameWord[], game: GameId, d: Difficulty): GameWord[] {
  // Tình huống «Động từ chuyển động» và kịch bản nhập vai chỉ dành cho trò của chúng; các trò khác chỉ dùng từ.
  if (game === 'roleplay') return all.filter((w) => !!w.roleplay);
  const words = game === 'motion' ? all : all.filter((w) => !w.motion && !w.roleplay);
  switch (game) {
    case 'match': {
      if (d !== 'easy') return words;
      const units = [...new Set(words.map((w) => w.unitId))].slice(-2);
      return words.filter((w) => units.includes(w.unitId));
    }
    case 'listen': {
      if (d === 'hard') return words;
      const single = words.filter(isSingle);
      return d === 'easy' ? single.filter((w) => stripStress(w.ru).length <= 5) : single;
    }
    case 'stress': {
      const ok = words.filter(
        (w) =>
          isSingle(w) &&
          !/[ёЁ]/.test(w.ru) &&
          countVowels(w.ru) >= 2 &&
          stressedVowelIndex(w.ru) !== null,
      );
      if (d === 'easy') return ok.filter((w) => countVowels(w.ru) === 2);
      if (d === 'medium') return ok.filter((w) => countVowels(w.ru) <= 3);
      return ok.filter((w) => countVowels(w.ru) >= 3);
    }
    case 'cases':
      return words.filter((w) => !!caseForms(w, SETTINGS.cases[d].number));
    case 'motion':
      return words.filter(
        (w) => !!w.motion && w.motion.difficulty <= SETTINGS.motion[d].maxDifficulty,
      );
  }
}

/* ------------------------- Động từ chuyển động ------------------------- */

/** Đáp án đúng của một tình huống. */
export function motionAnswer(m: MotionRound): string {
  return m.options.find((o) => o.correct)!.text;
}

/** Câu đã điền đáp án đúng. */
export function motionSentence(m: MotionRound): string {
  return m.text.replace('[[0]]', motionAnswer(m));
}

/** Tình huống của các Unit đã học, dạng GameWord để dùng chung kỷ lục, từ hay sai, ôn tập. */
export function learnedMotion(units: Unit[], progress: UnitProgress[]): GameWord[] {
  const byId = new Map(progress.map((p) => [p.unitId, p]));
  return units
    .filter((u) => unitLearned(byId.get(u.id)))
    .flatMap((u) =>
      (u.motion ?? []).map((m): GameWord => ({
        id: m.id,
        ru: motionSentence(m),
        vi: m.translation,
        unitId: u.id,
        level: u.level,
        motion: m,
        entryId: m.verb,
      })),
    );
}

/* ------------------------- Hội thoại nhập vai ------------------------- */

/**
 * Hội thoại nhập vai theo độ khó:
 * - dễ: hiện bản dịch câu của nhân vật kia và của các lựa chọn;
 * - vừa: ẩn bản dịch, bấm để xem;
 * - khó: ẩn cả chữ câu của nhân vật kia (nghe trước, bấm để xem chữ), lựa chọn chỉ có tiếng Nga.
 */
export const ROLEPLAY = {
  easy: { showTranslation: true, hideText: false },
  medium: { showTranslation: false, hideText: false },
  hard: { showTranslation: false, hideText: true },
} as const;

/** Kịch bản của các Unit đã học, dạng GameWord để dùng chung kỷ lục, «hay sai», màn kết quả. */
export function learnedRoleplay(units: Unit[], progress: UnitProgress[]): GameWord[] {
  const byId = new Map(progress.map((p) => [p.unitId, p]));
  return units
    .filter((u) => unitLearned(byId.get(u.id)))
    .flatMap((u) =>
      (u.roleplay ?? []).map((sc): GameWord => ({
        id: sc.id,
        ru: sc.titleRu,
        vi: sc.titleVi,
        unitId: u.id,
        level: u.level,
        roleplay: sc,
      })),
    );
}

export function roleplayTurn(sc: RoleplayScene, id: string): RoleplayTurn {
  const t = sc.turns.find((x) => x.id === id);
  if (!t) throw new Error(`Kịch bản ${sc.id} không có lượt ${id}`);
  return t;
}

/** Một lần chọn trong lượt chơi. */
export interface RoleplayPick {
  turn: string;
  choice: RoleplayChoice;
}

/**
 * Điểm một lượt chơi: mỗi lượt cần trả lời tính một câu, đúng khi lần chọn **đầu tiên** ở lượt đó là `best` hoặc `ok`.
 * Chọn sai rồi chọn lại vẫn tính là sai ở lượt đó.
 */
export function roleplayScore(
  sc: RoleplayScene,
  picks: RoleplayPick[],
): {
  correct: number;
  total: number;
  /** Lượt chọn sai lần đầu, kèm câu hay nhất ở lượt đó — để luyện lại. */
  missed: { turn: string; best: RoleplayChoice }[];
} {
  const first = new Map<string, RoleplayChoice>();
  for (const p of picks) if (!first.has(p.turn)) first.set(p.turn, p.choice);
  let correct = 0;
  const missed: string[] = [];
  for (const [turn, c] of first)
    if (c.verdict === 'wrong') missed.push(turn);
    else correct++;
  return {
    correct,
    total: first.size,
    missed: missed.map((turn) => ({
      turn,
      best: roleplayTurn(sc, turn).choices.find((c) => c.verdict === 'best')!,
    })),
  };
}

/* ------------------------------ Chuỗi cách ------------------------------ */

export type CaseNumber = 'sg' | 'pl';

export { CASE_INFO } from './morph-labels';

/** Sáu dạng của từ ở số đã chọn, hoặc null nếu từ không có bảng đó. */
export function caseForms(w: GameWord, number: CaseNumber): readonly string[] | null {
  const f = w.cases?.[number];
  return f && f.length === 6 ? f : null;
}

/** Các cách cần hỏi: số ít bỏ cách 1 (đã là dạng từ điển), số nhiều hỏi đủ 6. */
export function caseSteps(number: CaseNumber): number[] {
  return number === 'sg' ? [1, 2, 3, 4, 5] : [0, 1, 2, 3, 4, 5];
}

const plainKey = (s: string) => stripStress(s).toLowerCase().replace(/ё/g, 'е');

/**
 * Lựa chọn cho mức dễ: đáp án đúng và tối đa `n − 1` dạng khác của chính từ đó
 * (khác nhau khi bỏ trọng âm, khác đáp án), xáo trộn.
 */
export function caseOptions(
  forms: readonly string[],
  i: number,
  rand: () => number,
  n = 3,
): string[] {
  const answer = forms[i]!;
  const seen = new Set([plainKey(answer)]);
  const others: string[] = [];
  for (const f of shuffle(forms, rand)) {
    const k = plainKey(f);
    if (seen.has(k)) continue;
    seen.add(k);
    others.push(f);
  }
  return shuffle([answer, ...others.slice(0, n - 1)], rand);
}

/** Đáp án chọn có đúng không (bỏ qua trọng âm, е/ё, hoa/thường). */
export function sameForm(a: string, b: string): boolean {
  return plainKey(a) === plainKey(b);
}

/** Ghi chú khi cách 4 trùng với cách 1 hoặc cách 2 — quy tắc động vật / bất động vật. */
export function accusativeNote(forms: readonly string[], number: CaseNumber): string | null {
  const acc = forms[3]!;
  if (sameForm(acc, forms[0]!))
    return number === 'pl'
      ? 'Cách 4 số nhiều giống cách 1: danh từ chỉ vật.'
      : 'Ở từ này cách 4 giống cách 1.';
  if (sameForm(acc, forms[1]!))
    return number === 'pl'
      ? 'Cách 4 số nhiều giống cách 2: danh từ chỉ người hoặc con vật.'
      : 'Cách 4 giống cách 2: danh từ giống đực chỉ người hoặc con vật.';
  return null;
}

/** Bộ sinh số giả ngẫu nhiên có hạt giống (mulberry32) để test được. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(xs: readonly T[], rand: () => number): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/**
 * Chọn `n` từ, ưu tiên từ người học đã sai trong trò này (`weak`) rồi đến từ ngẫu nhiên.
 * Nếu không đủ từ khác nhau thì lặp lại (trộn lại vòng mới) — không bao giờ trả ít hơn n khi pool có từ.
 */
export function pickWords(
  pool: GameWord[],
  n: number,
  rand: () => number,
  weak: string[] = [],
): GameWord[] {
  if (!pool.length) return [];
  const weakSet = new Set(weak);
  const first = shuffle(
    pool.filter((w) => weakSet.has(w.id)),
    rand,
  );
  const rest = shuffle(
    pool.filter((w) => !weakSet.has(w.id)),
    rand,
  );
  const out = [...first, ...rest].slice(0, n);
  while (out.length < n) out.push(...shuffle(pool, rand).slice(0, n - out.length));
  return out;
}

/** Chia từ thành các vòng ghép cặp, mỗi vòng các từ (và nghĩa) khác nhau. */
export function matchRounds(
  pool: GameWord[],
  pairs: number,
  rounds: number,
  rand: () => number,
  weak: string[] = [],
): GameWord[][] {
  const per = Math.min(pairs, pool.length);
  const out: GameWord[][] = [];
  for (let r = 0; r < rounds; r++) {
    const round: GameWord[] = [];
    const vis = new Set<string>();
    for (const w of pickWords(pool, pool.length, rand, r === 0 ? weak : [])) {
      // Hai từ cùng nghĩa trong một vòng sẽ gây nhập nhằng → bỏ.
      if (vis.has(w.vi) || round.some((x) => x.id === w.id)) continue;
      vis.add(w.vi);
      round.push(w);
      if (round.length === per) break;
    }
    out.push(round);
  }
  return out;
}

/** Chấm «Nghe và gõ»: dùng bộ chấm chung (bỏ qua trọng âm, е/ё, hoa/thường; báo lỗi nhẹ). */
export function gradeListen(input: string, w: GameWord): TextGrade {
  return gradeText(input, [w.ru]);
}

/** Gợi ý cho mức dễ của «Nghe và gõ»: chữ cái đầu và số chữ. */
export function listenHint(w: GameWord): string {
  const plain = stripStress(w.ru);
  const letters = [...plain].filter((c) => /[а-яё]/i.test(c)).length;
  return `Bắt đầu bằng «${plain[0]}», gồm ${letters} chữ cái.`;
}

/** Điểm của một lượt chơi (0–100) và XP thưởng: mỗi câu đúng 2 XP, hoàn thành cả lượt thêm 5 XP. */
export function gameScore(correct: number, total: number): { percent: number; xp: number } {
  const percent = total ? Math.round((correct / total) * 100) : 0;
  return { percent, xp: correct * 2 + (total ? 5 : 0) };
}

/** Kỷ lục lưu trong meta. */
export interface GameBest {
  percent: number;
  /** Thời gian nhanh nhất (giây) — chỉ cho Ghép cặp. */
  seconds?: number;
  at: number;
}

export function bestKey(game: GameId, d: Difficulty): string {
  return `game-best:${game}:${d}`;
}

/** Kết quả mới có phải kỷ lục không: điểm cao hơn, hoặc cùng điểm mà nhanh hơn. */
export function isBetter(prev: GameBest | undefined, next: GameBest): boolean {
  if (!prev) return true;
  if (next.percent !== prev.percent) return next.percent > prev.percent;
  if (next.seconds === undefined || prev.seconds === undefined) return false;
  return next.seconds < prev.seconds;
}

/** Danh sách id từ người học hay sai trong trò chơi (để ưu tiên lần sau). */
export function weakKey(game: GameId): string {
  return `game-weak:${game}`;
}

export function updateWeak(prev: string[], missed: string[], hit: string[]): string[] {
  const hitSet = new Set(hit);
  const out = [...new Set([...missed, ...prev])].filter(
    (id) => !hitSet.has(id) || missed.includes(id),
  );
  return out.slice(0, 40);
}

/** Định dạng giây thành m:ss. */
export function clock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}
