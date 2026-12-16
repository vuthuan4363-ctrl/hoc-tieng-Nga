/**
 * Logic thuần cho trò chơi (CLAUDE.md mục 7): chỉ dùng từ của những bài người học đã học,
 * có ba mức độ khó. Không phụ thuộc giao diện để có unit test.
 */
import type { Entry, Level, Unit } from '../../content/schema';
import { gradeText, type TextGrade } from './grading';
import { countVowels, stressedVowelIndex, stripStress } from './russian';
import type { UnitProgress } from './storage/types';

export type GameId = 'match' | 'listen' | 'stress';
export type Difficulty = 'easy' | 'medium' | 'hard';

export const GAME_IDS: GameId[] = ['match', 'listen', 'stress'];

export interface GameWord {
  id: string;
  ru: string;
  vi: string;
  unitId: string;
  level: Level;
  voice?: string;
}

/** Số từ tối thiểu để chơi được từng trò. */
export const MIN_WORDS: Record<GameId, number> = { match: 4, listen: 4, stress: 4 };

/** Cấu hình theo độ khó. */
export const SETTINGS = {
  match: {
    easy: { pairs: 4, rounds: 2 },
    medium: { pairs: 5, rounds: 3 },
    hard: { pairs: 6, rounds: 3 },
  },
  listen: { easy: { rounds: 6 }, medium: { rounds: 8 }, hard: { rounds: 10 } },
  stress: { easy: { rounds: 8 }, medium: { rounds: 10 }, hard: { rounds: 12 } },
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
  return { id: e.id, ru: e.ru, vi: e.vi[0]!, unitId: u.id, level: u.level, voice: e.voice };
}

const isSingle = (w: GameWord) => !/[\s-]/.test(stripStress(w.ru));

/**
 * Từ dùng được cho từng trò và độ khó.
 * - Ghép cặp: dễ = từ của Unit gần nhất (tối đa 2 Unit), vừa = mọi từ đã học, khó = ưu tiên cụm từ dài.
 * - Nghe và gõ: dễ = từ ngắn (≤ 5 chữ), vừa = từ đơn, khó = cả cụm từ.
 * - Săn trọng âm: từ đơn ≥ 2 âm tiết, không có ё (ё luôn nhấn — quá dễ);
 *   dễ = 2 âm tiết, vừa = 2–3, khó = ≥ 3.
 */
export function eligible(words: GameWord[], game: GameId, d: Difficulty): GameWord[] {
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
  }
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
