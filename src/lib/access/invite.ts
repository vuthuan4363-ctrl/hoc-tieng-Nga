/**
 * Mã mời (rào nhẹ, DECISIONS mục 59): web là trang tĩnh nên không có máy chủ kiểm tra mã. Repo chỉ lưu bản băm
 * PBKDF2-HMAC-SHA-256 (có muối, lặp nhiều lần) của mã trong `public/config/invites.json`; trình duyệt băm mã
 * người học gõ rồi so. Dùng chung cho app (Web Crypto) và lệnh `npm run invite:*` (Node cũng có Web Crypto).
 * Logic thuần, có unit test.
 */

/** 31 ký tự dễ đọc: bỏ 0/O, 1/I/L để khỏi nhầm khi đọc qua điện thoại. */
export const CODE_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
export const CODE_LENGTH = 8;
export const CODE_PREFIX = 'NGA';

export interface InviteEntry {
  /** Mã nhận dạng công khai, ngẫu nhiên, không suy ra được mã mời. */
  id: string;
  /** PBKDF2-HMAC-SHA-256 của phần thân mã (8 ký tự), dạng hex. */
  hash: string;
  /** Ngày tạo, YYYY-MM-DD. */
  created: string;
  /** Hết hạn sau ngày này (giờ Việt Nam), YYYY-MM-DD. */
  expires?: string;
  /** Ngày thu hồi, YYYY-MM-DD. */
  revoked?: string;
}

export interface InviteFile {
  version: 1;
  algorithm: 'PBKDF2-SHA256';
  iterations: number;
  /** Muối chung (hex). */
  salt: string;
  codes: InviteEntry[];
}

/** `moved`: mã đã gắn với thiết bị khác, hoặc người quản lý đã gỡ khoá máy này (máy chủ kích hoạt, mục 63). */
export type InviteStatus = 'ok' | 'expired' | 'revoked' | 'unknown' | 'moved';

/** Chữ Kirin trông giống chữ Latin (người học hay đang bật bàn phím Nga). */
const CYRILLIC_LOOKALIKE: Record<string, string> = {
  А: 'A',
  В: 'B',
  Е: 'E',
  К: 'K',
  М: 'M',
  Н: 'H',
  О: 'O',
  Р: 'P',
  С: 'C',
  Т: 'T',
  У: 'Y',
  Х: 'X',
};

/**
 * Đưa mã người học gõ về 8 ký tự thân mã: bỏ khoảng trắng, gạch nối, tiền tố NGA; chữ thường thành hoa;
 * chữ Kirin trông giống Latin thành Latin. Trả về chuỗi rỗng nếu không thể là một mã.
 */
export function normalizeCode(input: string): string {
  let s = input
    .toUpperCase()
    .replace(/[А-ЯЁ]/g, (c) => CYRILLIC_LOOKALIKE[c] ?? c)
    .replace(/[^A-Z0-9]/g, '');
  if (s.length === CODE_LENGTH + CODE_PREFIX.length && s.startsWith(CODE_PREFIX))
    s = s.slice(CODE_PREFIX.length);
  if (s.length !== CODE_LENGTH) return '';
  for (const c of s) if (!CODE_ALPHABET.includes(c)) return '';
  return s;
}

/** NGA-XXXX-XXXX */
export function formatCode(body: string): string {
  return `${CODE_PREFIX}-${body.slice(0, 4)}-${body.slice(4)}`;
}

/** Sinh thân mã ngẫu nhiên (lấy mẫu loại bỏ để các ký tự đều nhau). */
export function randomCodeBody(rand: (n: number) => Uint8Array = randomBytes): string {
  let out = '';
  const limit = 256 - (256 % CODE_ALPHABET.length);
  while (out.length < CODE_LENGTH) {
    for (const b of rand(16)) {
      if (b >= limit) continue;
      out += CODE_ALPHABET[b % CODE_ALPHABET.length];
      if (out.length === CODE_LENGTH) break;
    }
  }
  return out;
}

export function randomBytes(n: number): Uint8Array {
  const a = new Uint8Array(n);
  crypto.getRandomValues(a);
  return a;
}

export const toHex = (b: ArrayBuffer | Uint8Array) =>
  [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');

export function fromHex(h: string): Uint8Array<ArrayBuffer> {
  const out = new Uint8Array(new ArrayBuffer(h.length / 2));
  for (let i = 0; i < out.length; i++) out[i] = parseInt(h.slice(i * 2, i * 2 + 2), 16);
  return out;
}

/** Băm thân mã: PBKDF2-HMAC-SHA-256, 32 byte, hex. */
export async function hashCode(body: string, saltHex: string, iterations: number): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(body),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: fromHex(saltHex), iterations },
    key,
    256,
  );
  return toHex(bits);
}

/** Thời điểm hết hạn: cuối ngày `expires` theo giờ Việt Nam (UTC+7). */
export function expiresAt(expires: string): number {
  return Date.parse(`${expires}T23:59:59+07:00`);
}

export function entryStatus(e: InviteEntry | undefined, now = Date.now()): InviteStatus {
  if (!e) return 'unknown';
  if (e.revoked) return 'revoked';
  if (e.expires && now > expiresAt(e.expires)) return 'expired';
  return 'ok';
}

/** Tìm mục khớp với mã người học gõ. */
export async function matchCode(
  input: string,
  file: InviteFile,
): Promise<{ status: InviteStatus | 'invalid'; entry?: InviteEntry }> {
  const body = normalizeCode(input);
  if (!body) return { status: 'invalid' };
  const h = await hashCode(body, file.salt, file.iterations);
  const entry = file.codes.find((c) => c.hash === h);
  return { status: entry ? entryStatus(entry) : 'unknown', entry };
}

/** Kiểm tra cấu trúc file (cả cho unit test: không được có mã dạng chữ hay ghi chú). */
export function isInviteFile(x: unknown): x is InviteFile {
  if (!x || typeof x !== 'object') return false;
  const f = x as Partial<InviteFile>;
  return (
    f.version === 1 &&
    f.algorithm === 'PBKDF2-SHA256' &&
    typeof f.iterations === 'number' &&
    typeof f.salt === 'string' &&
    /^[0-9a-f]{32,}$/.test(f.salt) &&
    Array.isArray(f.codes) &&
    f.codes.every(
      (c) =>
        typeof c.id === 'string' &&
        /^[0-9a-f]{64}$/.test(c.hash) &&
        /^\d{4}-\d{2}-\d{2}$/.test(c.created) &&
        Object.keys(c).every((k) => ['id', 'hash', 'created', 'expires', 'revoked'].includes(k)),
    )
  );
}

/* ---------------- Trạng thái trên trình duyệt (localStorage, không phải dữ liệu cá nhân) ---------------- */

export const ACCESS_KEY = 'htn-access';
export const TRIES_KEY = 'htn-access-tries';

export interface AccessRecord {
  id: string;
  expires?: string;
  at: number;
  /** Mã ký số (DECISIONS mục 63); không có = mã cũ dạng NGA-XXXX-XXXX (mục 59). */
  signed?: {
    /** Mã đầy đủ, để kiểm tra lại chữ ký khi khoá công khai đổi, và (PR 2) gửi các trường đã ký lên máy chủ. */
    token: string;
    /** Ghi chú của người quản lý («Bản dành cho: …»). */
    note: string;
    noActivation: boolean;
    /** Đã được máy chủ kích hoạt gắn với trình duyệt này. */
    activated?: boolean;
  };
}

export interface TriesRecord {
  fails: number;
  until: number;
}

/** Sau 5 lần sai liên tiếp phải chờ 30 giây; mỗi lần sai thêm, thời gian chờ gấp đôi, tối đa 15 phút. */
export const FREE_TRIES = 5;
export function lockoutMs(fails: number): number {
  if (fails < FREE_TRIES) return 0;
  return Math.min(30_000 * 2 ** (fails - FREE_TRIES), 15 * 60_000);
}

export function nextTries(prev: TriesRecord | null, now = Date.now()): TriesRecord {
  const fails = (prev?.fails ?? 0) + 1;
  return { fails, until: now + lockoutMs(fails) };
}
