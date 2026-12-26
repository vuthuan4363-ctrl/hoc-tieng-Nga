/**
 * Phía web của việc kích hoạt mã mời qua máy chủ nhỏ (DECISIONS mục 63).
 * - Gửi đi: các trường đã ký của mã (KHÔNG có ghi chú) và mã thiết bị ngẫu nhiên của trình duyệt này.
 * - Mã thiết bị: 16 byte ngẫu nhiên, tạo một lần, lưu ở localStorage; không suy ra được gì về người dùng hay máy.
 * - Chỉ gọi đúng địa chỉ `activation.url` trong cấu hình web.
 */
import { b64u, signCommand, verifyInvite, type AdminCommand, type SignedFields } from './token';

export const DEVICE_KEY = 'htn-device';
export const LAST_CHECK_KEY = 'htn-access-checked';
/** Khi có mạng, kiểm tra lại với máy chủ tối đa mỗi 6 giờ một lần. */
export const RECHECK_MS = 6 * 3_600_000;

export type ServerError =
  'bad-request' | 'bad-signature' | 'expired' | 'revoked' | 'other-device' | 'released';
export type ServerAnswer =
  { ok: true } | { ok: false; error: ServerError } | { ok: false; error: 'network' };

export function deviceId(): string {
  try {
    const old = localStorage.getItem(DEVICE_KEY);
    if (old && /^[A-Za-z0-9_-]{22}$/.test(old)) return old;
    const id = b64u(crypto.getRandomValues(new Uint8Array(16)));
    localStorage.setItem(DEVICE_KEY, id);
    return id;
  } catch {
    // Bộ nhớ bị chặn: mã chỉ dùng được trong tab này.
    return b64u(crypto.getRandomValues(new Uint8Array(16)));
  }
}

async function post(url: string, path: string, body: unknown): Promise<ServerAnswer> {
  try {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 15_000);
    const r = await fetch(`${url}${path}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      cache: 'no-store',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: ctl.signal,
    });
    clearTimeout(t);
    const j = (await r.json()) as ServerAnswer;
    return typeof j?.ok === 'boolean' ? j : { ok: false, error: 'network' };
  } catch {
    return { ok: false, error: 'network' };
  }
}

export const activate = (url: string, code: SignedFields) =>
  post(url, '/activate', { code, device: deviceId() });

/** Mã không gắn thiết bị thì không gửi mã thiết bị: máy chủ chỉ báo đã thu hồi hay chưa. */
export const check = (url: string, code: SignedFields, bound: boolean) =>
  post(url, '/check', bound ? { code, device: deviceId() } : { code });

/** Các trường đã ký của mã đã lưu (đọc lại từ chính mã). */
export async function fieldsOf(token: string, publicKey: string): Promise<SignedFields | null> {
  const v = await verifyInvite(token, publicKey);
  return v.ok ? v.fields : null;
}

export function lastCheck(): number {
  try {
    return Number(localStorage.getItem(LAST_CHECK_KEY)) || 0;
  } catch {
    return 0;
  }
}
export function markChecked(now = Date.now()) {
  try {
    localStorage.setItem(LAST_CHECK_KEY, String(now));
  } catch {
    /* bỏ qua */
  }
}

/* ---------------- Trang quản lý ---------------- */

export interface RemoteState {
  id: string;
  activatedAt: number | null;
  revokedAt: number | null;
}

/** Gửi lệnh quản lý đã ký bằng khoá quản lý. Lỗi mạng hay bị từ chối thì ném lỗi kèm lý do. */
export async function adminCall(
  url: string,
  secret: string,
  op: AdminCommand['op'],
  ids: string[],
): Promise<RemoteState[]> {
  const cmd: AdminCommand = { op, ids, ts: Date.now() };
  const sig = await signCommand(secret, cmd);
  let j: { ok?: boolean; error?: string; codes?: RemoteState[] };
  try {
    const r = await fetch(`${url}/admin`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ cmd, sig }),
      cache: 'no-store',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
    });
    j = (await r.json()) as typeof j;
  } catch {
    throw new Error('network');
  }
  if (!j.ok || !Array.isArray(j.codes)) throw new Error(j.error ?? 'bad-response');
  return j.codes;
}

export async function serverHealth(url: string): Promise<boolean> {
  try {
    const r = await fetch(`${url}/health`, { cache: 'no-store', credentials: 'omit' });
    return r.ok && (await r.text()).startsWith('OK');
  } catch {
    return false;
  }
}
