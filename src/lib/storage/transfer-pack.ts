/**
 * Nén gọn thẻ ôn tập cho mã chuyển máy (định dạng HTN2): lưu theo cột thay vì mỗi thẻ một đối tượng JSON,
 * bỏ các trường suy ra được (id), làm tròn số thực FSRS tới 2 chữ số thập phân và thời điểm tới phút.
 * Sai số này không ảnh hưởng thực tế tới lịch ôn (FSRS tính theo ngày). File sao lưu .json vẫn giữ đủ.
 * Mã ngắn hơn khoảng 3 lần, nên tiến độ lớn cần ít mã QR hơn.
 */
import type { CardKind, StoredCard } from './types';

export interface PackedCards {
  v: 1;
  /** Mốc thời gian (phút kể từ epoch); các cột thời gian lưu số phút tính từ mốc này. */
  base: number;
  units: (string | null)[];
  ref: string[];
  /** loại × 3 + chiều (0 không có, 1 ru-vi, 2 vi-ru). */
  k: number[];
  u: number[];
  due: number[];
  st: number[];
  df: number[];
  el: number[];
  sc: number[];
  ls: number[];
  r: number[];
  l: number[];
  s: number[];
  /** −1 = chưa ôn lần nào. */
  lr: number[];
  cr: number[];
  /** Chỉ số các thẻ bị tạm ẩn. */
  sus: number[];
  /** id không theo quy tắc chuẩn (hiếm): chỉ số → id. */
  ids: Record<number, string>;
}

const KINDS: CardKind[] = ['word', 'grammar', 'exercise'];
const DIRS = [undefined, 'ru-vi', 'vi-ru'] as const;

/** id chuẩn của thẻ (khớp src/lib/srs.ts: wordCardId, grammarCardId, exerciseCardId). */
export function standardCardId(c: Pick<StoredCard, 'kind' | 'ref' | 'direction'>): string {
  if (c.kind === 'word') return `w:${c.ref}:${c.direction}`;
  return `${c.kind === 'grammar' ? 'g' : 'x'}:${c.ref}`;
}

const MIN = 60_000;

export function packCards(cards: StoredCard[]): PackedCards {
  const times = cards.flatMap((c) => [c.createdAt, c.fsrs.due, c.fsrs.last_review ?? Infinity]);
  const base = cards.length ? Math.floor(Math.min(...times) / MIN) : 0;
  const m = (t: number) => Math.round(t / MIN) - base;
  const units: (string | null)[] = [];
  const unitIx = new Map<string | null, number>();
  const p: PackedCards = {
    v: 1,
    base,
    units,
    ref: [],
    k: [],
    u: [],
    due: [],
    st: [],
    df: [],
    el: [],
    sc: [],
    ls: [],
    r: [],
    l: [],
    s: [],
    lr: [],
    cr: [],
    sus: [],
    ids: {},
  };
  cards.forEach((c, i) => {
    if (!unitIx.has(c.unitId)) {
      unitIx.set(c.unitId, units.length);
      units.push(c.unitId);
    }
    const f = c.fsrs;
    p.ref.push(c.ref);
    p.k.push(KINDS.indexOf(c.kind) * 3 + DIRS.indexOf(c.direction));
    p.u.push(unitIx.get(c.unitId)!);
    p.due.push(m(f.due));
    p.st.push(Math.round(f.stability * 100));
    p.df.push(Math.round(f.difficulty * 100));
    p.el.push(f.elapsed_days);
    p.sc.push(f.scheduled_days);
    p.ls.push(f.learning_steps);
    p.r.push(f.reps);
    p.l.push(f.lapses);
    p.s.push(f.state);
    p.lr.push(f.last_review === null ? -1 : m(f.last_review));
    p.cr.push(m(c.createdAt));
    if (c.suspended) p.sus.push(i);
    if (c.id !== standardCardId(c)) p.ids[i] = c.id;
  });
  return p;
}

export function unpackCards(p: PackedCards): StoredCard[] {
  if (p.v !== 1 || !Array.isArray(p.ref)) throw new Error('Định dạng thẻ nén không hợp lệ.');
  const t = (x: number) => (x + p.base) * MIN;
  const sus = new Set(p.sus);
  return p.ref.map((ref, i) => {
    const kind = KINDS[Math.floor(p.k[i]! / 3)]!;
    const direction = DIRS[p.k[i]! % 3];
    const card: StoredCard = {
      id: '',
      kind,
      ref,
      ...(direction ? { direction } : {}),
      unitId: p.units[p.u[i]!] ?? null,
      fsrs: {
        due: t(p.due[i]!),
        stability: p.st[i]! / 100,
        difficulty: p.df[i]! / 100,
        elapsed_days: p.el[i]!,
        scheduled_days: p.sc[i]!,
        learning_steps: p.ls[i]!,
        reps: p.r[i]!,
        lapses: p.l[i]!,
        state: p.s[i] as StoredCard['fsrs']['state'],
        last_review: p.lr[i]! < 0 ? null : t(p.lr[i]!),
      },
      createdAt: t(p.cr[i]!),
      suspended: sus.has(i),
    };
    card.id = p.ids[i] ?? standardCardId(card);
    return card;
  });
}
