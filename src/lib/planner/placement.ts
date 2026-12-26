/**
 * Bài test xếp lớp thích ứng (CLAUDE.md mục 15.1). Thuần, không phụ thuộc giao diện.
 *
 * Mô hình: trình độ của người học là một cấp L (cấp đang học). Xác suất trả lời đúng một câu
 * cấp q: thấp hơn L → 0,9; bằng L → 0,65; cao hơn L → 0,25 (gần mức đoán mò trắc nghiệm 4 đáp án).
 * Sau mỗi câu cập nhật phân phối hậu nghiệm theo Bayes. Câu tiếp theo lấy ở cấp có xác suất cao
 * nhất của hậu nghiệm hiện tại, luân phiên kỹ năng ít được hỏi nhất. Dừng khi đủ chắc chắn,
 * hết câu hoặc hết giờ. Thiết kế: docs/PLANNER.md.
 */
import { LEVELS } from '../../../content/schema/constants';
import type { Level } from '../../../content/schema';
import type { PlacementEngine, PlacementQuestionRef, PlacementSession } from './planner';
import type { PlacementAnswer, PlacementResult, PlacementSkill, SkillEstimate } from './types';

export const P_BELOW = 0.9;
export const P_AT = 0.65;
export const P_ABOVE = 0.25;
/** Dừng khi xác suất của cấp chắc nhất đạt ngưỡng này… */
export const STOP_CONFIDENCE = 0.85;
/** …và đã trả lời ít nhất chừng này câu. */
export const MIN_QUESTIONS = 20;
export const MAX_QUESTIONS = 30;
/** Mỗi kỹ năng cần ít nhất chừng này câu… */
export const MIN_PER_SKILL = 5;
/** …và xác suất cấp chắc nhất của từng kỹ năng đạt ngưỡng này thì mới dừng sớm. */
export const SKILL_STOP_CONFIDENCE = 0.6;
export const DEFAULT_TIME_LIMIT_SEC = 600;
/**
 * Dưới chừng này câu thì không đưa ra cấp (dừng sớm quá: 2–3 câu đoán trúng có thể xếp nhầm lên
 * cấp cao). Người học được mời làm tiếp hoặc tự chọn cấp.
 */
export const MIN_FOR_RESULT = 8;

const SKILLS: readonly PlacementSkill[] = ['vocab', 'grammar', 'reading', 'listening'];
const li = (l: Level) => LEVELS.indexOf(l);

function pCorrect(q: Level, ability: number): number {
  const d = li(q) - ability;
  return d < 0 ? P_BELOW : d === 0 ? P_AT : P_ABOVE;
}

/** Phân phối hậu nghiệm trên các cấp `levels` sau các câu trả lời. */
export function posterior(answers: readonly PlacementAnswer[], levels: readonly Level[]): number[] {
  let p = levels.map(() => 1 / levels.length);
  for (const a of answers) {
    p = p.map((v, i) => {
      const pc = pCorrect(a.level, li(levels[i]!));
      return v * (a.correct ? pc : 1 - pc);
    });
    const s = p.reduce((x, y) => x + y, 0);
    p = p.map((v) => v / s);
  }
  return p;
}

function best(p: readonly number[]): number {
  return p.reduce((bi, v, i, a) => (v > a[bi]! ? i : bi), 0);
}

/** Các cấp mà ngân hàng câu hỏi có — test chỉ đo được trong khoảng này. */
export function bankLevels(bank: readonly PlacementQuestionRef[]): Level[] {
  return LEVELS.filter((l) => bank.some((q) => q.level === l));
}

function estimateFrom(
  answers: readonly PlacementAnswer[],
  levels: readonly Level[],
): SkillEstimate {
  const p = posterior(answers, levels);
  const i = best(p);
  return {
    level: levels[i] ?? 'a0',
    confidence: Math.round((p[i] ?? 0) * 100) / 100,
    answered: answers.length,
  };
}

export function createPlacementEngine(levels: readonly Level[] = LEVELS): PlacementEngine {
  const range = (bank: readonly PlacementQuestionRef[]) => {
    const b = bankLevels(bank);
    return b.length ? b : [...levels];
  };
  /**
   * Khoảng cấp để ước lượng: tới cấp cao nhất đã hỏi + 1 nấc (làm đúng hết cấp cao nhất
   * ngân hàng có thì xếp lên cấp kế tiếp, không đoán xa hơn những gì đã đo).
   */
  const estimateRange = (answers: readonly PlacementAnswer[]) => {
    const top = Math.max(0, ...answers.map((a) => li(a.level)));
    return levels.filter((l) => li(l) <= top + 1);
  };

  return {
    nextQuestion(session: PlacementSession, bank: PlacementQuestionRef[], now: number) {
      const lastRange = range(bank);
      const elapsed = (now - session.startedAt) / 1000;
      if (elapsed >= session.timeLimitSec) return null;
      const n = session.answers.length;
      if (n >= MAX_QUESTIONS) return null;
      const p = posterior(session.answers, lastRange);
      const bySkill = (sk: PlacementSkill) => session.answers.filter((a) => a.skill === sk);
      const skillSure = SKILLS.every((sk) => {
        const a = bySkill(sk);
        return (
          (a.length >= MIN_PER_SKILL ||
            !bank.some((q) => q.skill === sk && !session.asked.includes(q.id))) &&
          Math.max(...posterior(a, lastRange)) >= SKILL_STOP_CONFIDENCE
        );
      });
      if (n >= MIN_QUESTIONS && Math.max(...p) >= STOP_CONFIDENCE && skillSure) return null;

      const asked = new Set(session.asked);
      const left = bank.filter((q) => !asked.has(q.id));
      if (!left.length) return null;

      // 1. Kỹ năng: ít được hỏi nhất (trong số kỹ năng còn câu).
      const skillsLeft = SKILLS.filter((sk) => left.some((q) => q.skill === sk));
      const minCount = Math.min(...skillsLeft.map((sk) => bySkill(sk).length));
      const skill = skillsLeft.find((sk) => bySkill(sk).length === minCount)!;

      // 2. Cấp: theo hậu nghiệm của kỹ năng đó (khi đã có ≥ 2 câu), không thì theo hậu nghiệm chung;
      //    chưa có câu nào thì bắt đầu ở giữa khoảng. Hai câu liền đúng ở cấp đó → thử cao hơn một nấc.
      const own = bySkill(skill);
      const target =
        n === 0
          ? lastRange[Math.floor((lastRange.length - 1) / 2)]!
          : own.length >= 2
            ? lastRange[best(posterior(own, lastRange))]!
            : lastRange[best(p)]!;
      let want = li(target);
      const last2 = own.slice(-2);
      if (last2.length === 2 && last2.every((a) => a.correct && li(a.level) >= want)) want += 1;
      const pool = (lv: number) => left.filter((q) => q.skill === skill && li(q.level) === lv);
      let pick = pool(want);
      for (let d = 1; !pick.length && d < LEVELS.length; d++)
        pick = [...pool(want - d), ...pool(want + d)];
      if (!pick.length) pick = left;
      // Chọn ổn định nhưng không đoán trước: theo số câu đã hỏi.
      return pick[n % pick.length]!;
    },

    estimate(session: PlacementSession, now: number): PlacementResult {
      const rng = estimateRange(session.answers);
      const perSkill: PlacementResult['perSkill'] = {};
      for (const s of SKILLS) {
        const a = session.answers.filter((x) => x.skill === s);
        if (a.length) perSkill[s] = estimateFrom(a, rng);
      }
      return {
        id: `placement-${session.startedAt}`,
        takenAt: now,
        durationSec: Math.round((now - session.startedAt) / 1000),
        skipped: false,
        overall: estimateFrom(session.answers, rng),
        perSkill,
        answers: [...session.answers],
      };
    },

    explain: explainPlacement,
  };
}

const SKILL_VI: Record<PlacementSkill, { good: string; weak: string }> = {
  vocab: { good: 'nắm từ vựng', weak: 'từ vựng' },
  grammar: { good: 'nắm ngữ pháp', weak: 'ngữ pháp' },
  reading: { good: 'đọc', weak: 'đọc' },
  listening: { good: 'nghe', weak: 'nghe' },
};

export function confidenceVi(c: number): string {
  return c >= 0.8 ? 'cao' : c >= 0.6 ? 'khá' : 'thấp';
}

export function explainPlacement(r: PlacementResult): string {
  const L = (l: Level) => l.toUpperCase();
  if (r.skipped)
    return `Bạn tự chọn bắt đầu ở cấp ${L(r.overall.level)}. Có thể làm bài test bất cứ lúc nào.`;
  const parts: string[] = r.capped
    ? [
        `Kết quả của bạn ở khoảng ${L(r.capped.measured)}, cao hơn cấp cao nhất đang có nội dung (${L(r.capped.maxContent)}).`,
        `Bạn nên bắt đầu ở ${L(r.capped.maxContent)}: dùng bài kiểm tra vượt cấp để bỏ qua nhanh các Unit đã biết. Nội dung ${L(LEVELS[li(r.capped.maxContent) + 1] ?? r.capped.measured)} đang được bổ sung.`,
      ]
    : [
        `Bạn nên bắt đầu ở cấp ${L(r.overall.level)} (độ tin cậy ${confidenceVi(r.overall.confidence)}).`,
      ];
  const skills = (Object.entries(r.perSkill) as [PlacementSkill, SkillEstimate][]).filter(
    ([, e]) => e.answered >= 3,
  );
  if (skills.length >= 2) {
    const byHigh = [...skills].sort(
      (a, b) => li(b[1].level) - li(a[1].level) || b[1].confidence - a[1].confidence,
    );
    const byLow = [...skills].sort(
      (a, b) => li(a[1].level) - li(b[1].level) || b[1].confidence - a[1].confidence,
    );
    const [hiS, hi] = byHigh[0]!;
    const [loS, lo] = byLow[0]!;
    if (hi.level === lo.level) parts.push(`Các kỹ năng khá đồng đều ở mức ${L(hi.level)}.`);
    else
      parts.push(
        `Bạn ${SKILL_VI[hiS].good} tốt ở mức ${L(hi.level)} nhưng ${SKILL_VI[loS].weak} mới ở mức ${L(lo.level)}.`,
      );
  }
  if (r.overall.confidence < 0.6)
    parts.push(
      'Kết quả chưa chắc chắn lắm — bạn có thể sửa cấp xuất phát hoặc làm lại test sau vài tuần học.',
    );
  return parts.join(' ');
}

/** Cấp cao nhất đang có Unit: kết quả xếp lớp không bao giờ vượt cấp này. */
export function highestContentLevel(levels: readonly { id: Level; units: unknown[] }[]): Level {
  return [...levels].reverse().find((l) => l.units.length > 0)?.id ?? 'a0';
}

/** Đủ câu để đưa ra cấp chưa. */
export function enoughForResult(answers: readonly PlacementAnswer[]): boolean {
  return answers.length >= MIN_FOR_RESULT;
}

/**
 * Không gợi ý cấp chưa có nội dung: kết quả cao hơn `maxContent` thì hạ về `maxContent` và ghi lại
 * cấp đo được. Ước lượng theo kỹ năng giữ nguyên (đó là số đo, không phải gợi ý bắt đầu).
 */
export function capToContent(r: PlacementResult, maxContent: Level): PlacementResult {
  if (r.skipped || li(r.overall.level) <= li(maxContent)) return r;
  return {
    ...r,
    overall: { ...r.overall, level: maxContent },
    capped: { measured: r.overall.level, maxContent },
  };
}

/** Kết quả khi bỏ qua test và tự chọn cấp (hoặc chưa biết chữ Kirin → A0). */
export function skippedPlacement(level: Level, now: number): PlacementResult {
  return {
    id: `placement-${now}`,
    takenAt: now,
    durationSec: 0,
    skipped: true,
    overall: { level, confidence: 0, answered: 0 },
    perSkill: {},
    answers: [],
  };
}

export const placementEngine = createPlacementEngine();
