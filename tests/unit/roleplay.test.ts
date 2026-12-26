import { describe, expect, it } from 'vitest';
import type { RoleplayScene, Unit } from '../../content/schema';
import a207 from '../../content/a2/07-sosedi-po-obshchezhitiyu/unit.json';
import a217 from '../../content/a2/17-v-metro-i-na-vokzale/unit.json';
import a218 from '../../content/a2/18-chto-luchshe/unit.json';
import a221 from '../../content/a2/21-zapis-k-vrachu/unit.json';
import {
  eligible,
  learnedRoleplay,
  learnedWords,
  roleplayScore,
  roleplayTurn,
  type RoleplayPick,
} from '../../src/lib/games';
import { emptyUnitProgress } from '../../src/lib/progress';

const units = [a207, a217, a218, a221] as unknown as Unit[];
const learned = (id: string) => ({ ...emptyUnitProgress(id, 'a2'), done: ['vocab' as const] });
const scenes = units.flatMap((u) => u.roleplay ?? []);

/** Đi hết hội thoại, luôn chọn lựa chọn đầu tiên có verdict cho trước (nếu có), không thì `best`. */
function walk(sc: RoleplayScene, prefer: 'best' | 'ok' | 'wrong-then-best'): RoleplayPick[] {
  const picks: RoleplayPick[] = [];
  let id: string | undefined = sc.start;
  for (let guard = 0; id && guard < 50; guard++) {
    const t = roleplayTurn(sc, id);
    if (!t.choices.length) break;
    const best = t.choices.find((c) => c.verdict === 'best')!;
    if (prefer === 'wrong-then-best') {
      const wrong = t.choices.find((c) => c.verdict === 'wrong');
      if (wrong) picks.push({ turn: id, choice: wrong });
      picks.push({ turn: id, choice: best });
      id = best.next;
    } else {
      const c = t.choices.find((x) => x.verdict === prefer) ?? best;
      picks.push({ turn: id, choice: c });
      id = c.next;
    }
  }
  return picks;
}

describe('learnedRoleplay', () => {
  it('mở kịch bản khi đã học phần Từ mới của Unit chứa nó', () => {
    expect(learnedRoleplay(units, [])).toEqual([]);
    const w = learnedRoleplay(units, [learned('a2-18')]);
    expect(w).toHaveLength(1);
    expect(w[0]!.unitId).toBe('a2-18');
    expect(w[0]!.roleplay!.id).toBe(w[0]!.id);
  });

  it('có kịch bản ở cả bốn tình huống: ký túc xá, nhà ga, quán cà phê, phòng khám', () => {
    expect(scenes.map((s) => s.id).sort()).toEqual([
      'a2-07.rp-vecherinka',
      'a2-17.rp-bilet',
      'a2-18.rp-kafe',
      'a2-21.rp-poliklinika',
    ]);
  });

  it('trò nhập vai chỉ nhận kịch bản, các trò khác không nhận kịch bản', () => {
    const all = [
      ...learnedWords(
        units,
        units.map((u) => learned(u.id)),
      ),
      ...learnedRoleplay(
        units,
        units.map((u) => learned(u.id)),
      ),
    ];
    for (const d of ['easy', 'medium', 'hard'] as const) {
      expect(eligible(all, 'roleplay', d).every((w) => !!w.roleplay)).toBe(true);
      expect(eligible(all, 'roleplay', d)).toHaveLength(4);
      expect(eligible(all, 'match', d).some((w) => !!w.roleplay)).toBe(false);
    }
  });
});

describe('cấu trúc kịch bản', () => {
  it('giọng hai người nói khác nhau; mỗi lượt hỏi có ≥ 2 lựa chọn và ≥ 1 câu hay nhất', () => {
    for (const sc of scenes) {
      expect(sc.voice).not.toBe(sc.partner.voice);
      for (const t of sc.turns)
        if (t.choices.length) {
          expect(t.choices.length).toBeGreaterThanOrEqual(2);
          expect(t.choices.some((c) => c.verdict === 'best')).toBe(true);
          for (const c of t.choices) if (c.verdict !== 'wrong') expect(c.next).toBeTruthy();
        }
    }
  });

  it('đi theo câu hay nhất hoặc câu tạm được đều tới được lượt kết thúc', () => {
    for (const sc of scenes)
      for (const prefer of ['best', 'ok'] as const) {
        const picks = walk(sc, prefer);
        const last = picks[picks.length - 1]!.choice.next!;
        expect(roleplayTurn(sc, last).choices).toHaveLength(0);
      }
  });
});

describe('roleplayScore', () => {
  it('chọn câu hay nhất ở mọi lượt: điểm tối đa, không có lượt nào cần luyện lại', () => {
    for (const sc of scenes) {
      const picks = walk(sc, 'best');
      expect(roleplayScore(sc, picks)).toEqual({
        correct: picks.length,
        total: picks.length,
        missed: [],
      });
    }
  });

  it('câu tạm được vẫn tính là đúng', () => {
    for (const sc of scenes) {
      const picks = walk(sc, 'ok');
      const r = roleplayScore(sc, picks);
      expect(r.correct).toBe(r.total);
    }
  });

  it('chỉ tính lần chọn đầu tiên: sai rồi chọn lại vẫn là sai, và ghi câu hay nhất để luyện', () => {
    for (const sc of scenes) {
      const picks = walk(sc, 'wrong-then-best');
      const r = roleplayScore(sc, picks);
      const turns = new Set(picks.map((p) => p.turn));
      expect(r.total).toBe(turns.size);
      expect(r.correct).toBe(0);
      expect(r.missed).toHaveLength(turns.size);
      for (const m of r.missed) expect(m.best.verdict).toBe('best');
    }
  });
});
