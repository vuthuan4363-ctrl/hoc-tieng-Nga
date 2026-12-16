/**
 * Trạng thái mở/khoá Unit. Quy tắc (mục 4.4): Unit đầu tiên có nội dung luôn mở;
 * Unit sau mở khi Unit liền trước (theo thứ tự cấp → thứ tự bài) đã đạt ≥ passPercent.
 * Unit đang khoá vẫn làm được bài kiểm tra cuối để vượt qua (bài test vượt cấp).
 */
import type { Catalog, CatalogUnit } from '../../content/schema';
import type { UnitPart, UnitProgress } from './storage/types';
import { UNIT_PARTS } from './storage/types';

export type UnitStatus = 'locked' | 'open' | 'passed';

export function allUnits(c: Catalog): CatalogUnit[] {
  return c.levels.flatMap((l) => [...l.units].sort((a, b) => a.order - b.order));
}

export function unitStatuses(c: Catalog, progress: UnitProgress[]): Map<string, UnitStatus> {
  const byId = new Map(progress.map((p) => [p.unitId, p]));
  const out = new Map<string, UnitStatus>();
  let prevPassed = true;
  for (const u of allUnits(c)) {
    const p = byId.get(u.id);
    const st: UnitStatus = p?.passed ? 'passed' : prevPassed ? 'open' : 'locked';
    out.set(u.id, st);
    prevPassed = st === 'passed';
  }
  return out;
}

/** Unit nên học tiếp: Unit mở đầu tiên chưa đạt. */
export function nextUnit(c: Catalog, progress: UnitProgress[]): CatalogUnit | null {
  const st = unitStatuses(c, progress);
  return allUnits(c).find((u) => st.get(u.id) === 'open') ?? null;
}

/** Phần tiếp theo chưa làm trong Unit. */
export function nextPart(p: UnitProgress | undefined): UnitPart {
  return UNIT_PARTS.find((x) => !p?.done.includes(x)) ?? 'summary';
}

export function unitPercent(p: UnitProgress | undefined): number {
  if (!p) return 0;
  return Math.round((p.done.length / UNIT_PARTS.length) * 100);
}
