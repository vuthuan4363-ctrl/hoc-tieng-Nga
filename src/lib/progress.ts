/**
 * Các hành động học tập: hoàn thành phần bài, ghi kết quả bài tập, sổ lỗi sai,
 * thẻ ôn tập, XP và thời gian học. Tất cả đi qua ProgressStore.
 */
import type { Exercise, Level, Unit } from '../../content/schema';
import { addToDay, dayKey, emptyDay, XP } from './activity';
import type { Verdict } from './grading';
import { claimQuests } from './motivationStore';
import { skillOfExercise } from './report';
import { exerciseCardId, grammarCardId, newCard, reviewCard, wordCardId, type Grade } from './srs';
import { getStore, notifyProgress } from './store';
import type { DayActivity, StoredCard, UnitPart, UnitProgress } from './storage/types';
import { track } from './analytics';

export interface ExerciseOutcome {
  exercise: Exercise;
  /** 0–1. */
  score: number;
  verdict: Verdict;
  answer: string;
  expected: string;
  explanation: string;
}

async function bumpToday(delta: Partial<Omit<DayActivity, 'day'>>): Promise<void> {
  const s = getStore();
  const k = dayKey(new Date());
  const cur = (await s.getActivity(k)) ?? { ...emptyDay(k), v: 2 as const };
  const next = addToDay(cur, delta);
  // Nhiệm vụ hằng ngày vừa hoàn thành → cộng XP nhỏ (UX2-4).
  const done = await claimQuests(s, next);
  await s.putActivity(done ? addToDay(next, { xp: done * XP.quest }) : next);
}

export function emptyUnitProgress(unitId: string, level: Level): UnitProgress {
  const now = Date.now();
  return {
    unitId,
    level,
    done: [],
    practiceBest: null,
    testBest: null,
    passed: false,
    skippedByTest: false,
    startedAt: now,
    updatedAt: now,
  };
}

export async function getUnitProgress(unitId: string, level: Level): Promise<UnitProgress> {
  return (await getStore().getUnit(unitId)) ?? emptyUnitProgress(unitId, level);
}

/** Thêm thẻ từ hai chiều (Nga → Việt, Việt → Nga) cho các mục từ; bỏ qua thẻ đã có. */
export async function addWordCards(entryIds: string[], unitId: string | null): Promise<number> {
  const s = getStore();
  const now = Date.now();
  const add: StoredCard[] = [];
  for (const id of entryIds)
    for (const dir of ['ru-vi', 'vi-ru'] as const) {
      const cid = wordCardId(id, dir);
      if (!(await s.getCard(cid)))
        add.push(newCard({ id: cid, kind: 'word', ref: id, unitId, direction: dir }, now));
    }
  if (add.length) {
    await s.putCards(add);
    await bumpToday({ newWords: add.length / 2 });
    notifyProgress();
  }
  return add.length;
}

export async function markPartDone(unit: Unit, part: UnitPart): Promise<UnitProgress> {
  const s = getStore();
  const p = await getUnitProgress(unit.id, unit.level);
  const first = !p.done.includes(part);
  if (first) p.done = [...p.done, part];
  p.updatedAt = Date.now();
  await s.putUnit(p);
  // Màn «Mục tiêu» chỉ là đọc giới thiệu: không cộng XP, không tính là đã học hôm nay.
  if (first && part !== 'goals') await bumpToday({ xp: XP.unitPart, parts: 1 });
  if (part === 'vocab')
    await addWordCards(
      unit.vocab.map((v) => v.id),
      unit.id,
    );
  notifyProgress();
  return p;
}

/** Ghi kết quả một bài tập: XP, sổ lỗi sai, thẻ ôn điểm ngữ pháp. */
/** Unit chứa bài tập, suy từ id dạng «a0-04.t05» (bài tập của nhiều Unit chạy chung một loạt). */
export function unitIdOfExercise(id: string): string | null {
  return /^([a-c][0-2]-\d{2})\./.exec(id)?.[1] ?? null;
}

export async function recordExercise(
  o: ExerciseOutcome,
  given: { unitId: string | null; source: 'unit' | 'demo' },
): Promise<void> {
  const ctx =
    given.unitId === null && given.source === 'unit'
      ? { ...given, unitId: unitIdOfExercise(o.exercise.id) }
      : given;
  const now = Date.now();
  const ex = o.exercise;
  const xp =
    o.verdict === 'correct'
      ? XP.exerciseCorrect
      : o.verdict === 'almost'
        ? XP.exerciseAlmost
        : XP.exerciseWrong;
  // Bài viết tự chấm không tính vào độ chính xác theo kỹ năng.
  const skill = ex.type === 'writing' ? null : skillOfExercise(ex);
  await bumpToday({
    xp,
    exercises: 1,
    ...(o.verdict === 'correct' && ex.type !== 'writing' ? { correct: 1 } : {}),
    ...(skill ? { skills: { [skill]: [Math.max(0, Math.min(1, o.score)), 1] } } : {}),
  });
  await saveMistake(o, ctx, now);
  // Bộ đếm ẩn danh: chỉ mã câu (không gửi câu người học đã gõ).
  if (o.verdict === 'wrong') track('Câu làm sai', { cau: ex.id });
  notifyProgress();
}

/**
 * Sổ lỗi sai và lịch ôn của một câu: sai thì ghi vào sổ, đưa điểm ngữ pháp và chính câu đó vào
 * FSRS; đúng thì đánh dấu đã sửa. Không cộng XP (dùng chung cho «thi như thật»).
 */
async function saveMistake(
  o: ExerciseOutcome,
  ctx: { unitId: string | null; source: 'unit' | 'demo' },
  now: number,
): Promise<void> {
  const s = getStore();
  const ex = o.exercise;
  const existing = await s.getMistake(ex.id);
  // Bài viết tự chấm không đưa vào sổ lỗi sai.
  if (o.score < 1 && ex.type !== 'writing') {
    await s.putMistake({
      id: ex.id,
      exerciseId: ex.id,
      unitId: ctx.unitId,
      source: ctx.source,
      grammarPoint: ex.grammarPoint ?? null,
      lastAnswer: o.answer,
      expected: o.expected,
      explanation: o.explanation,
      count: (existing?.count ?? 0) + 1,
      firstAt: existing?.firstAt ?? now,
      lastAt: now,
      fixed: false,
    });
    // Điểm ngữ pháp đã sai → đưa vào lịch ôn FSRS.
    if (ex.grammarPoint) {
      const gid = grammarCardId(ex.grammarPoint);
      const g = await s.getCard(gid);
      await s.putCard(
        g
          ? reviewCard(g, 1 as Grade, now)
          : newCard({ id: gid, kind: 'grammar', ref: ex.grammarPoint, unitId: ctx.unitId }, now),
      );
    }
    const xid = exerciseCardId(ex.id);
    if (!(await s.getCard(xid)))
      await s.putCard(newCard({ id: xid, kind: 'exercise', ref: ex.id, unitId: ctx.unitId }, now));
  } else if (existing && !existing.fixed) {
    await s.putMistake({ ...existing, fixed: true, lastAt: now });
  }
}

/**
 * «Đưa vào ôn tập» ở trang kết quả thi như thật: các câu sai vào Sổ lỗi sai và hàng đợi FSRS,
 * không cộng XP, không tính là ngày có học (bài thi như thật không gắn với chuỗi ngày).
 */
export async function reviewExamMistakes(items: ExerciseOutcome[]): Promise<number> {
  const now = Date.now();
  let n = 0;
  for (const o of items) {
    if (o.score >= 1 || o.exercise.type === 'writing') continue;
    await saveMistake(o, { unitId: unitIdOfExercise(o.exercise.id), source: 'unit' }, now);
    n++;
  }
  if (n) notifyProgress();
  return n;
}

export async function recordScore(
  unit: Unit,
  kind: 'practice' | 'test',
  percent: number,
  opts: { skippedByTest?: boolean } = {},
): Promise<UnitProgress> {
  const s = getStore();
  const p = await getUnitProgress(unit.id, unit.level);
  if (kind === 'practice') p.practiceBest = Math.max(p.practiceBest ?? 0, percent);
  else {
    p.testBest = Math.max(p.testBest ?? 0, percent);
    const wasPassed = p.passed;
    if (percent >= unit.summary.passPercent) {
      p.passed = true;
      p.passedAt ??= Date.now();
      if (opts.skippedByTest && !p.done.includes('summary')) p.skippedByTest = true;
      if (!p.done.includes('summary')) p.done = [...p.done, 'summary'];
      if (!wasPassed) await bumpToday({ xp: XP.unitPassed });
    }
  }
  p.updatedAt = Date.now();
  await s.putUnit(p);
  notifyProgress();
  return p;
}

export async function recordReview(card: StoredCard, grade: Grade): Promise<StoredCard> {
  const next = reviewCard(card, grade, Date.now());
  await getStore().putCard(next);
  await bumpToday({ xp: XP.review, reviews: 1 });
  notifyProgress();
  return next;
}

/** Cộng thời gian học (giây) vào hôm nay. */
export async function addStudySeconds(seconds: number): Promise<void> {
  await bumpToday({ seconds });
  notifyProgress();
}

/** Ghi một lượt chơi: cộng XP và thời gian học vào hôm nay. */
export async function recordGame(xp: number, seconds: number): Promise<void> {
  await bumpToday({ xp, seconds, games: 1 });
  notifyProgress();
}
