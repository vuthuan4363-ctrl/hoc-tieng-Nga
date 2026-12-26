/**
 * Máy chủ kích hoạt chạy ngay trong tiến trình test: đúng lõi `server/activation/core.ts` và lớp D1
 * `server/activation/d1.ts`, trên SQLite trong bộ nhớ (`node:sqlite`, cùng phương ngữ SQL với Cloudflare D1).
 */
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { createHandler } from '../../server/activation/core';
import { d1Store, type D1Like, type D1Stmt } from '../../server/activation/d1';

const SCHEMA = readFileSync(new URL('../../server/activation/schema.sql', import.meta.url), 'utf8');

type Param = null | number | bigint | string;

export function memoryD1(): D1Like & { raw: DatabaseSync } {
  const db = new DatabaseSync(':memory:');
  db.exec(SCHEMA);
  return {
    raw: db,
    prepare(sql: string): D1Stmt {
      let args: Param[] = [];
      const st: D1Stmt = {
        bind(...v: unknown[]) {
          args = v as Param[];
          return st;
        },
        first: <T>() => Promise.resolve((db.prepare(sql).get(...args) as T | undefined) ?? null),
        all: <T>() => Promise.resolve({ results: db.prepare(sql).all(...args) as T[] }),
        run: () => Promise.resolve(db.prepare(sql).run(...args)),
      };
      return st;
    },
  };
}

export function memoryServer(publicKey: string, now: () => number = Date.now) {
  const db = memoryD1();
  const handle = createHandler({ store: d1Store(db), publicKey, now });
  /** Toàn bộ bảng (để test kiểm tra máy chủ không lưu gì thừa). */
  const dump = () => db.raw.prepare('SELECT * FROM codes').all() as Record<string, unknown>[];
  return { handle, dump };
}
