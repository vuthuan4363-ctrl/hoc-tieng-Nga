import { describe, expect, it } from 'vitest';
import { computeStreak, emptyDay } from '../../src/lib/activity';
import {
  BADGES,
  FREEZE_MAX,
  FREEZE_PRICE_XP,
  applyConsumed,
  badgeRemaining,
  buyFreeze,
  eligibleQuests,
  emptyFreeze,
  evaluateBadges,
  generateQuests,
  questProgress,
  questsToReward,
  type BadgeStats,
  type QuestContext,
} from '../../src/lib/motivation';
import { MemoryProgressStore as MemoryStore } from '../../src/lib/storage/memory-store';
import { claimQuests, ensureQuests, loadStreak, META_FREEZE } from '../../src/lib/motivationStore';

const act = (days: string[]) => days.map((d) => ({ ...emptyDay(d), xp: 10 }));

const ctx = (o: Partial<QuestContext> = {}): QuestContext => ({
  due: 0,
  unit: { id: 'a1-02', title: 'Gia đình', vocabDone: false },
  gamesOpen: true,
  dailyGoalMin: 20,
  ...o,
});

describe('nhiệm vụ hằng ngày', () => {
  it('3 nhiệm vụ, xác định theo ngày, ôn thẻ đến hạn luôn đứng đầu', () => {
    const a = generateQuests('2026-12-25', ctx({ due: 4 }));
    expect(a).toHaveLength(3);
    expect(a[0]).toMatchObject({ kind: 'review', target: 4, label: 'Ôn hết 4 thẻ đến hạn' });
    expect(generateQuests('2026-12-25', ctx({ due: 4 }))).toEqual(a);
    expect(new Set(a.map((q) => q.kind)).size).toBe(3);
    // Ngày khác có thể chọn khác, nhưng vẫn đủ 3 và không trùng.
    const days = ['2026-12-26', '2026-12-27', '2026-12-28', '2026-12-29'];
    const sets = days.map((d) =>
      generateQuests(d, ctx())
        .map((q) => q.kind)
        .join(),
    );
    expect(new Set(sets).size).toBeGreaterThan(1);
  });

  it('không có nhiệm vụ đòi nội dung chưa mở', () => {
    const none = eligibleQuests(ctx({ due: 0, unit: null, gamesOpen: false }));
    expect(none.map((q) => q.kind)).toEqual(['minutes']);
    expect(
      generateQuests('2026-12-25', ctx({ due: 0, unit: null, gamesOpen: false })),
    ).toHaveLength(1);
    const kinds = eligibleQuests(ctx({ gamesOpen: false })).map((q) => q.kind);
    expect(kinds).not.toContain('game');
    expect(kinds).not.toContain('review');
    // Đã học phần Từ mới thì không giao nhiệm vụ thêm từ.
    const v = eligibleQuests(ctx({ unit: { id: 'x', title: 'X', vocabDone: true } }));
    expect(v.map((q) => q.kind)).not.toContain('words');
  });

  it('nhiều thẻ đến hạn: chỉ giao 10 thẻ', () => {
    expect(eligibleQuests(ctx({ due: 37 }))[0]).toMatchObject({
      target: 10,
      label: 'Ôn 10 thẻ đến hạn',
    });
  });

  it('tiến độ và cộng thưởng một lần', () => {
    const quests = [
      { kind: 'correct' as const, target: 10, label: '' },
      { kind: 'minutes' as const, target: 20, label: '' },
      { kind: 'game' as const, target: 1, label: '' },
    ];
    const day = { ...emptyDay('2026-12-25'), correct: 12, seconds: 600, games: 1 };
    expect(quests.map((q) => questProgress(q, day))).toEqual([10, 10, 1]);
    const qd = { day: '2026-12-25', quests, rewarded: [] };
    expect(questsToReward(qd, day)).toEqual(['correct', 'game']);
    expect(questsToReward({ ...qd, rewarded: ['correct', 'game'] }, day)).toEqual([]);
  });

  it('ProgressStore: sinh một lần mỗi ngày, cộng XP khi xong', async () => {
    const store = new MemoryStore();
    const catalog = {
      levels: [
        {
          id: 'a1',
          units: [
            { id: 'a1-01', level: 'a1', order: 1, titleRu: '', titleVi: 'Chào hỏi', minutes: 30 },
          ],
        },
      ],
    } as unknown as Parameters<typeof ensureQuests>[1]['catalog'];
    const now = new Date(2026, 11, 25, 9);
    const qd = await ensureQuests(store, { catalog, units: [], cards: [], dailyGoalMin: 10 }, now);
    expect(qd.quests.length).toBe(3);
    expect(qd.quests.some((q) => q.label.includes('«Chào hỏi»'))).toBe(true);
    // Lần gọi thứ hai trong ngày trả về đúng danh sách cũ.
    const again = await ensureQuests(
      store,
      { catalog, units: [], cards: [], dailyGoalMin: 60 },
      new Date(2026, 11, 25, 20),
    );
    expect(again).toEqual(qd);
    const full = {
      ...emptyDay('2026-12-25'),
      seconds: 3600,
      correct: 20,
      parts: 2,
      newWords: 10,
    };
    expect(await claimQuests(store, full)).toBe(3);
    expect(await claimQuests(store, full)).toBe(0);
    // Ngày khác: không cộng theo danh sách cũ.
    expect(await claimQuests(store, { ...full, day: '2026-12-26' })).toBe(0);
  });
});

describe('đóng băng chuỗi', () => {
  const today = new Date(2026, 11, 16); // thứ Tư

  it('tuần đã dùng ngày miễn phí: ngày dự trữ phủ ngày bỏ lỡ thứ hai', () => {
    // Bỏ lỡ 14/12 (thứ Hai) và 15/12 (thứ Ba), cùng tuần.
    const a = act(['2026-12-12', '2026-12-13', '2026-12-16']);
    expect(computeStreak(a, today).days).toBe(1);
    const s = computeStreak(a, today, { owned: ['2026-12-01'], used: [] });
    expect(s.days).toBe(3);
    expect(s.frozen).toEqual(['2026-12-15', '2026-12-14']);
    expect(s.newlyReserved).toHaveLength(1);
    expect(s.consumed).toEqual(['2026-12-01']);
  });

  it('ngày đã phủ được giữ, không trừ lần hai', () => {
    const a = act(['2026-12-12', '2026-12-13', '2026-12-16']);
    const first = computeStreak(a, today, { owned: ['2026-12-01'], used: [] });
    const st = applyConsumed({ owned: ['2026-12-01'], used: [], spentXp: 200 }, first);
    expect(st.owned).toEqual([]);
    const second = computeStreak(a, today, st);
    expect(second.days).toBe(3);
    expect(second.consumed).toEqual([]);
  });

  it('không dùng ngày dự trữ mua sau ngày bỏ lỡ (không cứu chuỗi cũ)', () => {
    const a = act(['2026-12-12', '2026-12-13', '2026-12-16']);
    const s = computeStreak(a, today, { owned: ['2026-12-15'], used: [] });
    expect(s.days).toBe(1);
    expect(s.consumed).toEqual([]);
  });

  it('không dùng ngày dự trữ khi chưa quay lại học (cuối chuỗi)', () => {
    const a = act(['2026-12-12', '2026-12-13']);
    const s = computeStreak(a, today, { owned: ['2026-12-01', '2026-12-02'], used: [] });
    expect(s.days).toBe(0);
    expect(s.consumed).toEqual([]);
  });

  it('bỏ lỡ quá nhiều ngày thì đứt dù còn dự trữ', () => {
    const a = act(['2026-12-08', '2026-12-16']);
    const s = computeStreak(a, today, { owned: ['2026-12-01', '2026-12-02'], used: [] });
    expect(s.days).toBe(1);
    expect(s.consumed).toEqual([]);
  });

  it('đổi XP: giá cố định, tối đa 2, đủ XP mới đổi được', () => {
    let st = emptyFreeze();
    expect(buyFreeze(st, FREEZE_PRICE_XP - 1, '2026-12-16')).toMatchObject({
      ok: false,
      reason: 'xp',
    });
    let r = buyFreeze(st, 1000, '2026-12-16');
    expect(r.ok).toBe(true);
    st = r.state;
    expect(st).toMatchObject({ owned: ['2026-12-16'], spentXp: FREEZE_PRICE_XP });
    // Số dư = 1000 − 200 = 800 → đổi tiếp được.
    st = buyFreeze(st, 1000, '2026-12-16').state;
    expect(st.owned).toHaveLength(FREEZE_MAX);
    r = buyFreeze(st, 1000, '2026-12-16');
    expect(r).toMatchObject({ ok: false, reason: 'max' });
    // Số dư không đủ sau khi đã đổi.
    expect(buyFreeze({ ...emptyFreeze(), spentXp: 900 }, 1000, 'x')).toMatchObject({
      reason: 'xp',
    });
  });

  it('loadStreak ghi lại ngày dự trữ đã dùng vào meta', async () => {
    const store = new MemoryStore();
    await store.setMeta(META_FREEZE, { owned: ['2026-12-01'], used: [], spentXp: 200 });
    const a = act(['2026-12-12', '2026-12-13', '2026-12-16']);
    const r = await loadStreak(store, a, today);
    expect(r.streak.days).toBe(3);
    expect(await store.getMeta(META_FREEZE)).toMatchObject({ owned: [], used: ['2026-12-15'] });
    // Bản sao lưu cũ không có khoá này → mặc định.
    const fresh = await loadStreak(new MemoryStore(), a, today);
    expect(fresh.freeze).toEqual({ owned: [], used: [], spentXp: 0 });
  });
});

describe('huy hiệu', () => {
  const base: BadgeStats = {
    passedUnits: 0,
    wordsKnown: 0,
    bestStreak: 0,
    levels: { a0: [0, 6], a1: [0, 24], a2: [0, 24] },
    examsDone: 0,
    reviews: 0,
  };

  it('có đủ cột mốc trong kế hoạch, id không trùng', () => {
    const ids = BADGES.map((b) => b.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of [
      'first-unit',
      'level-a0',
      'level-a1',
      'level-a2',
      'words-100',
      'words-500',
      'words-1000',
      'streak-7',
      'streak-30',
      'streak-100',
      'first-exam',
      'reviews-1000',
    ])
      expect(ids).toContain(id);
  });

  it('ghi ngày đạt một lần, giữ ngày cũ', () => {
    const s = {
      ...base,
      passedUnits: 6,
      levels: { ...base.levels, a0: [6, 6] as [number, number] },
    };
    const r = evaluateBadges(s, {}, '2026-12-20');
    expect(r.newly).toEqual(['first-unit', 'level-a0']);
    const r2 = evaluateBadges({ ...s, wordsKnown: 120 }, r.earned, '2026-12-25');
    expect(r2.newly).toEqual(['words-100']);
    expect(r2.earned['first-unit']).toBe('2026-12-20');
    // Số liệu giảm (nhập bản sao lưu cũ hơn) vẫn giữ huy hiệu đã đạt.
    expect(evaluateBadges(base, r2.earned, '2026-12-26').earned['words-100']).toBe('2026-12-25');
  });

  it('báo còn thiếu bao nhiêu', () => {
    const b = BADGES.find((x) => x.id === 'words-500')!;
    expect(badgeRemaining(b, { ...base, wordsKnown: 120 })).toBe('Còn 380 từ');
    const l = BADGES.find((x) => x.id === 'level-a1')!;
    expect(badgeRemaining(l, { ...base, levels: { ...base.levels, a1: [20, 24] } })).toBe(
      'Còn 4 Unit',
    );
  });
});
