/**
 * Lớp lưu trữ trên Cloudflare D1 (SQLite). Chỉ dùng phần nhỏ của API D1 nên khai báo kiểu tại chỗ, không cần
 * gói @cloudflare/workers-types. Test chạy chính lớp này trên `node:sqlite` (tests/unit/activation.test.ts).
 */
import type { Row, Store } from './core';

export interface D1Stmt {
  bind(...v: unknown[]): D1Stmt;
  first<T>(): Promise<T | null>;
  all<T>(): Promise<{ results: T[] }>;
  run(): Promise<unknown>;
}
export interface D1Like {
  prepare(sql: string): D1Stmt;
}

interface DbRow {
  id: string;
  device: string | null;
  activated_at: number | null;
  revoked_at: number | null;
}
const toRow = (r: DbRow): Row => ({
  id: r.id,
  device: r.device,
  activatedAt: r.activated_at,
  revokedAt: r.revoked_at,
});

const SELECT = 'SELECT id, device, activated_at, revoked_at FROM codes';

export function d1Store(db: D1Like): Store {
  const get = async (id: string) => {
    const r = await db.prepare(`${SELECT} WHERE id = ?1`).bind(id).first<DbRow>();
    return r ? toRow(r) : null;
  };
  // Mỗi câu lệnh là một giao dịch; D1 ghi tuần tự nên hai máy kích hoạt cùng lúc chỉ một máy được gắn.
  const each = async (ids: string[], sql: string, ...extra: unknown[]) => {
    for (const id of ids)
      await db
        .prepare(sql)
        .bind(id, ...extra)
        .run();
  };
  return {
    get,
    async bind(id, device, now) {
      await db
        .prepare(
          `INSERT INTO codes (id, device, activated_at) VALUES (?1, ?2, ?3)
           ON CONFLICT(id) DO UPDATE SET device = excluded.device, activated_at = excluded.activated_at
           WHERE codes.device IS NULL AND codes.revoked_at IS NULL`,
        )
        .bind(id, device, now)
        .run();
      return (await get(id))!;
    },
    unbind: (ids) => each(ids, 'UPDATE codes SET device = NULL, activated_at = NULL WHERE id = ?1'),
    revoke: (ids, now) =>
      each(
        ids,
        `INSERT INTO codes (id, revoked_at) VALUES (?1, ?2)
         ON CONFLICT(id) DO UPDATE SET revoked_at = COALESCE(codes.revoked_at, excluded.revoked_at)`,
        now,
      ),
    async many(ids) {
      if (!ids.length) return [];
      const out: Row[] = [];
      for (let i = 0; i < ids.length; i += 90) {
        const part = ids.slice(i, i + 90);
        const q = `${SELECT} WHERE id IN (${part.map((_, j) => `?${j + 1}`).join(',')})`;
        const { results } = await db
          .prepare(q)
          .bind(...part)
          .all<DbRow>();
        out.push(...results.map(toRow));
      }
      return out;
    },
  };
}
