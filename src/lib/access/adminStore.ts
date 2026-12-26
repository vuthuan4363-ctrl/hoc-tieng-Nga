/**
 * Dữ liệu của trang quản lý mã mời (#/admin/invites), CHỈ trên trình duyệt của người quản lý (localStorage):
 * khoá quản lý (khoá bí mật Ed25519) và danh sách mã đã tạo. Không có trong repo, không gửi lên máy chủ
 * (máy chủ kích hoạt chỉ nhận lệnh đã ký và mã định danh). Xuất / nhập bằng file JSON để cất giữ và chuyển máy.
 */
import type { AdminKey } from './token';

export interface AdminCode {
  id: string;
  note: string;
  /** YYYY-MM-DD giờ Việt Nam */
  created: string;
  /** YYYY-MM-DD, null = vĩnh viễn */
  expires: string | null;
  noActivation: boolean;
  /** Mã đầy đủ, để sao chép lại link. */
  token: string;
}

export interface AdminFile {
  kind: 'htn-admin';
  version: 1;
  exportedAt: string;
  key: AdminKey;
  codes: AdminCode[];
}

const KEY = 'htn-admin-key';
const CODES = 'htn-admin-codes';

function read<T>(k: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(k) ?? 'null') as T | null;
  } catch {
    return null;
  }
}

export const getAdminKey = () => read<AdminKey>(KEY);
export function setAdminKey(k: AdminKey | null) {
  if (k) localStorage.setItem(KEY, JSON.stringify(k));
  else localStorage.removeItem(KEY);
}

export const getCodes = (): AdminCode[] => read<AdminCode[]>(CODES) ?? [];
export const setCodes = (c: AdminCode[]) => localStorage.setItem(CODES, JSON.stringify(c));

export function exportFile(key: AdminKey, codes: AdminCode[], now = new Date()): AdminFile {
  return { kind: 'htn-admin', version: 1, exportedAt: now.toISOString(), key, codes };
}

const isCode = (c: unknown): c is AdminCode => {
  const o = c as Partial<AdminCode> | null;
  return (
    !!o &&
    typeof o.id === 'string' &&
    /^[0-9a-f]{12}$/.test(o.id) &&
    typeof o.note === 'string' &&
    typeof o.created === 'string' &&
    (o.expires === null || typeof o.expires === 'string') &&
    typeof o.token === 'string'
  );
};

/** Đọc file xuất (hoặc null nếu không phải file của trang này). */
export function parseAdminFile(x: unknown): AdminFile | null {
  const o = x as Partial<AdminFile> | null;
  if (!o || o.kind !== 'htn-admin' || o.version !== 1) return null;
  if (!o.key || typeof o.key.secret !== 'string' || typeof o.key.publicKey !== 'string')
    return null;
  const codes = Array.isArray(o.codes) ? o.codes.filter(isCode) : [];
  return {
    kind: 'htn-admin',
    version: 1,
    exportedAt: String(o.exportedAt ?? ''),
    key: o.key,
    codes: codes.map((c) => ({ ...c, noActivation: !!c.noActivation })),
  };
}

/** Gộp danh sách khi nhập file: giữ mọi mã, mã trùng định danh thì lấy bản trong file. */
export function mergeCodes(a: AdminCode[], b: AdminCode[]): AdminCode[] {
  const m = new Map(a.map((c) => [c.id, c]));
  for (const c of b) m.set(c.id, c);
  return [...m.values()].sort((x, y) => (x.created < y.created ? 1 : -1));
}
