/**
 * Trạng thái mã mời trên trình duyệt này. Lưu ở localStorage (tách khỏi IndexedDB tiến độ học), nên:
 * - file sao lưu và chuyển máy bằng QR không mang theo mã: máy mới phải nhập mã;
 * - mã bị thu hồi hay hết hạn thì chỉ phải nhập mã mới, tiến độ học giữ nguyên.
 */
import {
  ACCESS_KEY,
  TRIES_KEY,
  entryStatus,
  expiresAt,
  isInviteFile,
  type AccessRecord,
  type InviteFile,
  type InviteStatus,
  type TriesRecord,
} from './invite';

function read<T>(key: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') as T | null;
  } catch {
    return null;
  }
}

function write(key: string, v: unknown | null) {
  try {
    if (v == null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(v));
  } catch {
    /* bộ nhớ bị chặn (chế độ riêng tư cũ): mã chỉ có hiệu lực tới khi đóng tab */
  }
}

let memory: AccessRecord | null = null;

export const getAccess = (): AccessRecord | null => memory ?? read<AccessRecord>(ACCESS_KEY);
export function setAccess(r: AccessRecord | null) {
  memory = r;
  write(ACCESS_KEY, r);
}

export const getTries = () => read<TriesRecord>(TRIES_KEY);
export const setTries = (r: TriesRecord | null) => write(TRIES_KEY, r);

/**
 * Kiểm tra nhanh lúc mở web, không cần mạng: có mã đã lưu và chưa quá ngày hết hạn đã lưu kèm.
 * Thu hồi chỉ biết được khi tải lại danh sách mã (`recheckAccess`).
 */
export function localAccess(now = Date.now()): 'ok' | 'expired' | 'none' {
  const r = getAccess();
  if (!r?.id) return 'none';
  if (r.expires && now > expiresAt(r.expires)) return 'expired';
  return 'ok';
}

/** Tải danh sách mã (không qua bộ nhớ đệm, để mã vừa thu hồi có hiệu lực ngay khi web cập nhật). */
export async function loadInvites(): Promise<InviteFile> {
  const r = await fetch('./config/invites.json', { cache: 'no-cache' });
  if (!r.ok) throw new Error(`invites ${r.status}`);
  const j: unknown = await r.json();
  if (!isInviteFile(j)) throw new Error('invites: sai cấu trúc');
  return j;
}

/**
 * Đối chiếu mã đã lưu với danh sách mới nhất. Không tải được (offline) thì giữ nguyên: người học vẫn vào được.
 * Trả về lý do khoá nếu mã không còn hiệu lực.
 */
export async function recheckAccess(): Promise<Exclude<InviteStatus, 'ok'> | null> {
  const r = getAccess();
  if (!r) return null;
  let file: InviteFile;
  try {
    file = await loadInvites();
  } catch {
    return null;
  }
  const entry = file.codes.find((c) => c.id === r.id);
  const st = entryStatus(entry);
  if (st === 'ok') {
    // Ngày hết hạn có thể vừa được đổi: lưu lại để lần sau kiểm tra offline đúng.
    if (entry!.expires !== r.expires) setAccess({ ...r, expires: entry!.expires });
    return null;
  }
  setAccess(null);
  return st;
}
