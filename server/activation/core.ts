/**
 * Lõi máy chủ kích hoạt mã mời (DECISIONS mục 63). Viết theo chuẩn Web (Request → Response), không phụ thuộc nhà
 * cung cấp: Cloudflare Worker (`worker.ts`) và test (Node) dùng chung; muốn chuyển sang dịch vụ khác chỉ cần viết
 * một lớp `Store` mới.
 *
 * Máy chủ chỉ lưu: mã định danh, mã thiết bị ngẫu nhiên, thời điểm kích hoạt, thời điểm thu hồi.
 * Không lưu (và không ghi nhật ký) IP, tên, email, ghi chú, nội dung yêu cầu.
 */
import {
  isExpired,
  verifyCommand,
  verifyFields,
  type AdminCommand,
  type SignedFields,
} from '../../src/lib/access/token';

export interface Row {
  id: string;
  device: string | null;
  activatedAt: number | null;
  revokedAt: number | null;
}

export interface Store {
  get(id: string): Promise<Row | null>;
  /** Nguyên tử: gắn thiết bị nếu mã chưa gắn và chưa thu hồi; trả về bản ghi sau khi ghi. */
  bind(id: string, device: string, now: number): Promise<Row>;
  unbind(ids: string[]): Promise<void>;
  revoke(ids: string[], now: number): Promise<void>;
  many(ids: string[]): Promise<Row[]>;
}

export type Answer =
  | { ok: true }
  | {
      ok: false;
      error: 'bad-request' | 'bad-signature' | 'expired' | 'revoked' | 'other-device' | 'released';
    };

const DEVICE = /^[A-Za-z0-9_-]{22}$/;
const ID = /^[0-9a-f]{12}$/;
/** Lệnh quản lý chỉ có hiệu lực trong 5 phút quanh thời điểm ký (không dùng lại được về sau). */
export const COMMAND_WINDOW_MS = 5 * 60_000;
const MAX_IDS = 1000;

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
  'access-control-allow-headers': 'content-type',
  'access-control-max-age': '86400',
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...CORS,
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  });
}

function isFields(x: unknown): x is SignedFields {
  const f = x as Partial<SignedFields> | null;
  return !!f && typeof f.head === 'string' && typeof f.nh === 'string' && typeof f.sig === 'string';
}

export interface Options {
  store: Store;
  /** Khoá công khai của người quản lý (base64url). */
  publicKey: string;
  now?: () => number;
}

export function createHandler({ store, publicKey, now = Date.now }: Options) {
  /** Kiểm tra mã: chữ ký, hạn dùng (theo đồng hồ máy chủ). */
  type Claims = NonNullable<Awaited<ReturnType<typeof verifyFields>>>;
  async function claims(
    body: Record<string, unknown>,
  ): Promise<{ claims: Claims } | { error: 'bad-request' | 'bad-signature' | 'expired' }> {
    if (!isFields(body.code)) return { error: 'bad-request' };
    const c = await verifyFields(body.code, publicKey);
    if (!c) return { error: 'bad-signature' };
    if (isExpired(c.expires, now())) return { error: 'expired' };
    return { claims: c };
  }

  async function activate(body: Record<string, unknown>): Promise<Answer> {
    const device = body.device;
    if (typeof device !== 'string' || !DEVICE.test(device))
      return { ok: false, error: 'bad-request' };
    const v = await claims(body);
    if ('error' in v) return { ok: false, error: v.error };
    if (v.claims.noActivation) return { ok: true };
    const row = await store.bind(v.claims.id, device, now());
    if (row.revokedAt) return { ok: false, error: 'revoked' };
    return row.device === device ? { ok: true } : { ok: false, error: 'other-device' };
  }

  async function check(body: Record<string, unknown>): Promise<Answer> {
    const device = body.device;
    if (device !== undefined && (typeof device !== 'string' || !DEVICE.test(device)))
      return { ok: false, error: 'bad-request' };
    const v = await claims(body);
    if ('error' in v) return { ok: false, error: v.error };
    const row = await store.get(v.claims.id);
    if (row?.revokedAt) return { ok: false, error: 'revoked' };
    // Mã không cần kích hoạt: chỉ kiểm tra thu hồi.
    if (v.claims.noActivation || device === undefined) return { ok: true };
    if (!row) {
      // Mất dữ liệu phía máy chủ (hiếm): gắn lại cho máy đang hỏi thay vì khoá mọi người.
      const r = await store.bind(v.claims.id, device, now());
      return r.device === device ? { ok: true } : { ok: false, error: 'other-device' };
    }
    if (row.device === null) return { ok: false, error: 'released' };
    return row.device === device ? { ok: true } : { ok: false, error: 'other-device' };
  }

  async function admin(body: Record<string, unknown>): Promise<Response> {
    const c = body.cmd as Partial<AdminCommand> | undefined;
    if (
      !c ||
      !['status', 'unbind', 'revoke'].includes(c.op as string) ||
      typeof c.ts !== 'number' ||
      !Array.isArray(c.ids) ||
      c.ids.length > MAX_IDS ||
      !c.ids.every((x) => typeof x === 'string' && ID.test(x)) ||
      typeof body.sig !== 'string'
    )
      return json({ ok: false, error: 'bad-request' }, 400);
    const cmd: AdminCommand = { op: c.op as AdminCommand['op'], ids: c.ids, ts: c.ts };
    if (!(await verifyCommand(cmd, body.sig, publicKey)))
      return json({ ok: false, error: 'bad-signature' }, 403);
    if (Math.abs(now() - cmd.ts) > COMMAND_WINDOW_MS)
      return json({ ok: false, error: 'stale' }, 403);
    if (cmd.op === 'unbind') await store.unbind(cmd.ids);
    if (cmd.op === 'revoke') await store.revoke(cmd.ids, now());
    const rows = await store.many(cmd.ids);
    return json({
      ok: true,
      // Không trả mã thiết bị: người quản lý chỉ cần biết đã kích hoạt hay chưa.
      codes: rows.map((r) => ({
        id: r.id,
        activatedAt: r.device ? r.activatedAt : null,
        revokedAt: r.revokedAt,
      })),
    });
  }

  return async function handle(req: Request): Promise<Response> {
    const path = new URL(req.url).pathname.replace(/\/+$/, '') || '/';
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    if (req.method === 'GET' && (path === '/health' || path === '/'))
      return new Response('OK: htn-activation\n', {
        headers: {
          ...CORS,
          'content-type': 'text/plain; charset=utf-8',
          'cache-control': 'no-store',
        },
      });
    if (req.method !== 'POST') return json({ ok: false, error: 'not-found' }, 404);
    let body: Record<string, unknown>;
    try {
      const text = await req.text();
      if (text.length > 20_000) return json({ ok: false, error: 'bad-request' }, 413);
      body = JSON.parse(text) as Record<string, unknown>;
      if (!body || typeof body !== 'object') throw new Error('body');
    } catch {
      return json({ ok: false, error: 'bad-request' }, 400);
    }
    if (path === '/activate') return json(await activate(body));
    if (path === '/check') return json(await check(body));
    if (path === '/admin') return admin(body);
    return json({ ok: false, error: 'not-found' }, 404);
  };
}
