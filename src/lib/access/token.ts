/**
 * Mã mời ký số Ed25519 (DECISIONS mục 63). Logic thuần, dùng chung cho web, trang quản lý, máy chủ kích hoạt và test.
 *
 * Cấu trúc (base64url của các byte):
 *   [0]      phiên bản (1)
 *   [1]      cờ: bit 0 = không cần kích hoạt qua máy chủ
 *   [2..7]   mã định danh ngẫu nhiên, 6 byte
 *   [8..9]   hạn dùng: số ngày kể từ 2025-01-01 (big-endian), 0 = vĩnh viễn
 *   [10]     độ dài ghi chú n (≤ 40)
 *   [11..]   ghi chú UTF-8, n byte
 *   [..+64]  chữ ký Ed25519 trên «htn-invite-v1» ‖ byte 0..9 ‖ SHA-256(ghi chú)
 *
 * Ghi chú được ký qua bản băm, nên máy chủ kiểm tra được chữ ký mà không cần nhận ghi chú.
 */
import * as ed from '@noble/ed25519';

export const TOKEN_VERSION = 1;
export const FLAG_NO_ACTIVATION = 1;
export const NOTE_MAX_BYTES = 40;
const EPOCH = Date.UTC(2025, 0, 1);
const DAY = 86_400_000;
const DOMAIN = new TextEncoder().encode('htn-invite-v1');
const ADMIN_DOMAIN = new TextEncoder().encode('htn-admin-v1');

export interface InviteClaims {
  /** 12 ký tự hex. */
  id: string;
  /** YYYY-MM-DD (hết hiệu lực sau 23:59 giờ Việt Nam ngày này), hoặc null = vĩnh viễn. */
  expires: string | null;
  note: string;
  /** Không gắn thiết bị (dành cho nơi không kết nối được máy chủ kích hoạt). */
  noActivation: boolean;
}

/** Phần gửi lên máy chủ: đủ để kiểm tra chữ ký, không có ghi chú. */
export interface SignedFields {
  /** base64url của byte 0..9 */
  head: string;
  /** base64url của SHA-256(ghi chú) */
  nh: string;
  /** base64url của chữ ký */
  sig: string;
}

/* ---------------- base64url, hex ---------------- */

export function b64u(bytes: Uint8Array): string {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function fromB64u(s: string): Uint8Array<ArrayBuffer> | null {
  if (!/^[A-Za-z0-9_-]*$/.test(s)) return null;
  try {
    const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4));
    const out = new Uint8Array(new ArrayBuffer(bin.length));
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  } catch {
    return null;
  }
}

const hex = (b: Uint8Array) => [...b].map((x) => x.toString(16).padStart(2, '0')).join('');

function concat(...parts: Uint8Array[]): Uint8Array<ArrayBuffer> {
  const out = new Uint8Array(new ArrayBuffer(parts.reduce((n, p) => n + p.length, 0)));
  let o = 0;
  for (const p of parts) {
    out.set(p, o);
    o += p.length;
  }
  return out;
}

async function sha256(b: Uint8Array<ArrayBuffer>): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', b));
}

/* ---------------- Ngày ---------------- */

export function dayNumber(date: string): number {
  return Math.round((Date.parse(`${date}T00:00:00Z`) - EPOCH) / DAY);
}

export function dayString(n: number): string {
  return new Date(EPOCH + n * DAY).toISOString().slice(0, 10);
}

/** Hôm nay theo giờ Việt Nam (UTC+7), YYYY-MM-DD. */
export function todayVN(now = Date.now()): string {
  return new Date(now + 7 * 3_600_000).toISOString().slice(0, 10);
}

/** Cộng tháng theo lịch (31/1 + 1 tháng = 28 hoặc 29/2). */
export function addMonths(date: string, months: number): string {
  const [y, m, d] = date.split('-').map(Number) as [number, number, number];
  const target = new Date(Date.UTC(y, m - 1 + months, 1));
  const last = new Date(
    Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0),
  ).getUTCDate();
  target.setUTCDate(Math.min(d, last));
  return target.toISOString().slice(0, 10);
}

/** Mã hết hiệu lực sau 23:59:59 giờ Việt Nam của ngày `expires`. */
export function isExpired(expires: string | null, now = Date.now()): boolean {
  return expires !== null && now > Date.parse(`${expires}T23:59:59+07:00`);
}

/* ---------------- Khoá ---------------- */

export interface AdminKey {
  /** base64url, 32 byte */
  secret: string;
  /** base64url, 32 byte */
  publicKey: string;
}

export async function generateAdminKey(): Promise<AdminKey> {
  const secret = ed.utils.randomSecretKey();
  return { secret: b64u(secret), publicKey: b64u(await ed.getPublicKeyAsync(secret)) };
}

/** Khoá công khai tương ứng khoá bí mật (null nếu chuỗi không phải khoá hợp lệ). */
export async function publicKeyOf(secret: string): Promise<string | null> {
  const sk = fromB64u(secret.trim());
  if (!sk || sk.length !== 32) return null;
  return b64u(await ed.getPublicKeyAsync(sk));
}

/* ---------------- Tạo và đọc mã ---------------- */

function utf8Note(note: string): Uint8Array<ArrayBuffer> {
  const b = new TextEncoder().encode(note.trim());
  if (b.length > NOTE_MAX_BYTES) throw new Error('note-too-long');
  return b;
}

/** Số byte UTF-8 của ghi chú (chữ có dấu tiếng Việt chiếm 2–3 byte). */
export const noteBytes = (note: string) => new TextEncoder().encode(note.trim()).length;

export async function signInvite(
  secret: string,
  claims: Omit<InviteClaims, 'id'> & { id?: string },
): Promise<{ token: string; id: string }> {
  const sk = fromB64u(secret);
  if (!sk || sk.length !== 32) throw new Error('bad-key');
  const idBytes = claims.id ? fromHex(claims.id) : crypto.getRandomValues(new Uint8Array(6));
  const exp = claims.expires === null ? 0 : dayNumber(claims.expires);
  if (exp < 0 || exp > 0xffff) throw new Error('bad-expiry');
  const head = new Uint8Array([
    TOKEN_VERSION,
    claims.noActivation ? FLAG_NO_ACTIVATION : 0,
    ...idBytes,
    exp >> 8,
    exp & 0xff,
  ]);
  const note = utf8Note(claims.note);
  const msg = concat(DOMAIN, head, await sha256(note));
  const sig = await ed.signAsync(msg, sk);
  return { token: b64u(concat(head, new Uint8Array([note.length]), note, sig)), id: hex(idBytes) };
}

function fromHex(h: string): Uint8Array {
  const out = new Uint8Array(h.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(h.slice(i * 2, i * 2 + 2), 16);
  return out;
}

export type TokenProblem = 'malformed' | 'bad-signature';

function parseHead(head: Uint8Array): Omit<InviteClaims, 'note'> | null {
  if (head.length !== 10 || head[0] !== TOKEN_VERSION) return null;
  const exp = (head[8]! << 8) | head[9]!;
  return {
    id: hex(head.slice(2, 8)),
    expires: exp === 0 ? null : dayString(exp),
    noActivation: (head[1]! & FLAG_NO_ACTIVATION) !== 0,
  };
}

async function verifySig(
  head: Uint8Array,
  noteHash: Uint8Array,
  sig: Uint8Array,
  publicKey: string,
): Promise<boolean> {
  const pk = fromB64u(publicKey);
  if (!pk || pk.length !== 32 || sig.length !== 64) return false;
  try {
    return await ed.verifyAsync(sig, concat(DOMAIN, head, noteHash), pk);
  } catch {
    return false;
  }
}

/** Đọc và kiểm tra chữ ký một mã. Không kiểm tra hạn (để báo đúng «đã hết hạn»). */
export async function verifyInvite(
  token: string,
  publicKey: string,
): Promise<
  { ok: true; claims: InviteClaims; fields: SignedFields } | { ok: false; problem: TokenProblem }
> {
  const b = fromB64u(token.trim());
  if (!b || b.length < 10 + 1 + 64) return { ok: false, problem: 'malformed' };
  const head = b.slice(0, 10);
  const n = b[10]!;
  if (n > NOTE_MAX_BYTES || b.length !== 11 + n + 64) return { ok: false, problem: 'malformed' };
  const parsed = parseHead(head);
  if (!parsed) return { ok: false, problem: 'malformed' };
  const noteB = b.slice(11, 11 + n);
  let note: string;
  try {
    note = new TextDecoder('utf-8', { fatal: true }).decode(noteB);
  } catch {
    return { ok: false, problem: 'malformed' };
  }
  const nh = await sha256(noteB);
  const sig = b.slice(11 + n);
  if (!(await verifySig(head, nh, sig, publicKey))) return { ok: false, problem: 'bad-signature' };
  return {
    ok: true,
    claims: { ...parsed, note },
    fields: { head: b64u(head), nh: b64u(nh), sig: b64u(sig) },
  };
}

/** Phía máy chủ: kiểm tra các trường đã ký (không có ghi chú). */
export async function verifyFields(
  f: SignedFields,
  publicKey: string,
): Promise<Omit<InviteClaims, 'note'> | null> {
  const head = fromB64u(f.head);
  const nh = fromB64u(f.nh);
  const sig = fromB64u(f.sig);
  if (!head || !nh || !sig || nh.length !== 32) return null;
  const parsed = parseHead(head);
  if (!parsed) return null;
  return (await verifySig(head, nh, sig, publicKey)) ? parsed : null;
}

/**
 * Lấy mã từ những gì người học dán vào: link `…#/invite/<mã>`, chính mã, có thể kèm khoảng trắng hay xuống dòng
 * (Zalo hay ngắt dòng link dài).
 */
export function extractToken(input: string): string {
  const s = input.replace(/\s+/g, '');
  const m = /#\/invite\/([^/?#]+)/.exec(s);
  let t = m ? m[1]! : s;
  try {
    t = decodeURIComponent(t);
  } catch {
    /* giữ nguyên */
  }
  return t;
}

/** Trông như mã ký số (không phải mã cũ NGA-XXXX-XXXX). */
export const looksLikeToken = (s: string) => /^[A-Za-z0-9_-]{30,}$/.test(s);

/* ---------------- Lệnh quản lý gửi máy chủ (PR 2) ---------------- */

export interface AdminCommand {
  op: 'status' | 'unbind' | 'revoke';
  ids: string[];
  /** ms */
  ts: number;
}

const cmdBytes = (c: AdminCommand) =>
  concat(ADMIN_DOMAIN, new TextEncoder().encode(`${c.op}|${c.ts}|${c.ids.join(',')}`));

export async function signCommand(secret: string, c: AdminCommand): Promise<string> {
  const sk = fromB64u(secret);
  if (!sk || sk.length !== 32) throw new Error('bad-key');
  return b64u(await ed.signAsync(cmdBytes(c), sk));
}

export async function verifyCommand(c: AdminCommand, sig: string, publicKey: string) {
  const s = fromB64u(sig);
  const pk = fromB64u(publicKey);
  if (!s || s.length !== 64 || !pk || pk.length !== 32) return false;
  try {
    return await ed.verifyAsync(s, cmdBytes(c), pk);
  } catch {
    return false;
  }
}
