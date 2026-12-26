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
import { loadSiteConfig } from '../siteConfig';
import { activate, check, lastCheck, markChecked, RECHECK_MS } from './activation';
import { isExpired, verifyInvite } from './token';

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
export async function recheckAccess(
  opts: { force?: boolean } = {},
): Promise<Exclude<InviteStatus, 'ok'> | null> {
  const r = getAccess();
  if (!r) return null;
  if (r.signed) return recheckSigned(r, opts.force ?? false);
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

/** «Bản dành cho: …» trên máy này (ghi chú của mã ký số); rỗng với mã cũ. */
export const accessNote = (): string => getAccess()?.signed?.note ?? '';

/**
 * Mã ký số:
 * 1. Kiểm tra lại chữ ký với khoá công khai hiện hành (khoá đổi vì lộ khoá cũ thì mã cũ mất hiệu lực) và hạn dùng.
 * 2. Có máy chủ kích hoạt: khi có mạng, tối đa mỗi 6 giờ hỏi máy chủ mã có bị thu hồi, hay đã chuyển sang máy khác
 *    (hoặc bị gỡ khoá) không. Mã nhập trước khi bật máy chủ thì được kích hoạt lúc này.
 * Không đọc được cấu hình hay không gọi được máy chủ thì giữ nguyên: người học vẫn học offline bình thường.
 */
async function recheckSigned(
  r: AccessRecord,
  force: boolean,
): Promise<Exclude<InviteStatus, 'ok'> | null> {
  const signed = r.signed!;
  const c = await loadSiteConfig();
  if (!c.invitePublicKey) return null;
  const v = await verifyInvite(signed.token, c.invitePublicKey);
  const lock = (why: Exclude<InviteStatus, 'ok'>) => {
    setAccess(null);
    return why;
  };
  if (!v.ok) return lock('revoked');
  if (isExpired(v.claims.expires)) return lock('expired');
  const url = c.activation.url;
  if (!url) return null;
  if (!force && Date.now() - lastCheck() < RECHECK_MS) return null;
  const needBind = !v.claims.noActivation && !signed.activated;
  const ans = needBind
    ? await activate(url, v.fields)
    : await check(url, v.fields, !v.claims.noActivation);
  if (ans.ok) {
    markChecked();
    if (needBind) setAccess({ ...r, signed: { ...signed, activated: true } });
    return null;
  }
  switch (ans.error) {
    case 'expired':
      return lock('expired');
    case 'revoked':
    case 'bad-signature':
      return lock('revoked');
    case 'other-device':
    case 'released':
      return lock('moved');
    default:
      return null;
  }
}
