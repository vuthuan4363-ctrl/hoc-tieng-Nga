/**
 * Sao lưu / khôi phục tiến độ: file .json có kiểm tra phiên bản và migration,
 * cùng "mã chuyển máy" (nén + base64url) để chuyển sang điện thoại khác bằng QR hoặc dán chữ.
 */
import { DEFAULT_SETTINGS, type BackupData } from './types';
import { emptyPlannerState, type PlannerState } from '../planner/types';
import { packCards, unpackCards, type PackedCards } from './transfer-pack';

export const BACKUP_FORMAT = 'hoc-tieng-nga-backup';
/** Phiên bản định dạng sao lưu hiện tại. */
export const BACKUP_VERSION = 1;

export interface BackupFile {
  format: typeof BACKUP_FORMAT;
  version: number;
  exportedAt: string;
  appVersion: string;
  data: BackupData;
}

export class BackupError extends Error {}

type Json = Record<string, unknown>;

/**
 * Các bước migration: MIGRATIONS[n] nâng dữ liệu từ phiên bản n lên n+1.
 * Phiên bản 0 = bản thử nghiệm trước khi phát hành, chỉ có `progress` thay cho `units`
 * (giữ lại để minh hoạ và kiểm thử cơ chế migration).
 */
const MIGRATIONS: Record<number, (d: Json) => Json> = {
  0: (d) => {
    const { progress, ...rest } = d;
    return { ...rest, units: Array.isArray(progress) ? progress : [] };
  },
};

function isObj(v: unknown): v is Json {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function arr(v: unknown, name: string): unknown[] {
  if (v === undefined) return [];
  if (!Array.isArray(v)) throw new BackupError(`Trường "${name}" phải là danh sách.`);
  return v;
}

export function makeBackup(data: BackupData, appVersion: string, now = new Date()): BackupFile {
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: now.toISOString(),
    appVersion,
    data,
  };
}

/** Kiểm tra, nâng cấp và trả về dữ liệu sao lưu hợp lệ. Ném BackupError nếu không hợp lệ. */
export function parseBackup(raw: unknown): BackupData {
  if (!isObj(raw) || raw.format !== BACKUP_FORMAT)
    throw new BackupError('Đây không phải file sao lưu của ứng dụng Học tiếng Nga.');
  const version = raw.version;
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 0)
    throw new BackupError('File sao lưu thiếu số phiên bản.');
  if (version > BACKUP_VERSION)
    throw new BackupError(
      `File sao lưu được tạo bởi phiên bản mới hơn (định dạng ${version}). Hãy cập nhật ứng dụng rồi thử lại.`,
    );
  if (!isObj(raw.data)) throw new BackupError('File sao lưu không có dữ liệu.');
  let data: Json = raw.data;
  for (let v = version; v < BACKUP_VERSION; v++) {
    const step = MIGRATIONS[v];
    if (!step) throw new BackupError(`Không có bước nâng cấp từ định dạng ${v}.`);
    data = step(data);
  }
  const d = data;
  return {
    settings: { ...DEFAULT_SETTINGS, ...(isObj(d.settings) ? d.settings : {}) },
    meta: isObj(d.meta) ? d.meta : {},
    units: arr(d.units, 'units') as BackupData['units'],
    cards: arr(d.cards, 'cards') as BackupData['cards'],
    mistakes: arr(d.mistakes, 'mistakes') as BackupData['mistakes'],
    activity: arr(d.activity, 'activity') as BackupData['activity'],
    reviews: arr(d.reviews, 'reviews') as BackupData['reviews'],
    planner: parsePlanner(d.planner),
  };
}

function parsePlanner(v: unknown): PlannerState {
  if (v === undefined) return emptyPlannerState();
  if (!isObj(v) || v.schemaVersion !== 1)
    throw new BackupError('Dữ liệu lộ trình học trong file sao lưu không hợp lệ.');
  const base = emptyPlannerState();
  return {
    ...base,
    ...(v as Partial<PlannerState>),
    history: arr(v.history, 'planner.history') as PlannerState['history'],
  };
}

/* ---------------- Mã chuyển máy ---------------- */

/** Mã chuyển máy hiện tại: thẻ ôn nén theo cột (transfer-pack.ts). */
export const TRANSFER_PREFIX = 'HTN2.';
/** Mã kiểu cũ (JSON nguyên), vẫn nhập được. */
export const TRANSFER_PREFIX_V1 = 'HTN1.';
/** Nhận diện mã chuyển máy (mọi phiên bản) trong chuỗi bất kỳ. */
export const TRANSFER_CODE_RE = /HTN[12]\.[A-Za-z0-9_-]+/;

function toBase64Url(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000)
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(s: string): Uint8Array {
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/');
  const pad = b64.length % 4 ? '='.repeat(4 - (b64.length % 4)) : '';
  const bin = atob(b64 + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream) {
  const blob = new Blob([bytes as BlobPart]);
  const out = blob.stream().pipeThrough(stream);
  return new Uint8Array(await new Response(out).arrayBuffer());
}

/** Nén file sao lưu thành chuỗi ngắn: thẻ ôn nén theo cột, rồi deflate-raw + base64url. */
export async function encodeTransfer(file: BackupFile): Promise<string> {
  const { cards, ...rest } = file.data;
  const payload = { ...file, data: rest, cardsPacked: packCards(cards) };
  const json = new TextEncoder().encode(JSON.stringify(payload));
  const packed = await pipe(json, new CompressionStream('deflate-raw'));
  return TRANSFER_PREFIX + toBase64Url(packed);
}

export async function decodeTransfer(code: string): Promise<BackupData> {
  const c = code.trim().replace(/\s+/g, '');
  const prefix = [TRANSFER_PREFIX, TRANSFER_PREFIX_V1].find((x) => c.startsWith(x));
  if (!prefix) throw new BackupError('Mã chuyển không hợp lệ.');
  let json: string;
  try {
    const bytes = await pipe(
      fromBase64Url(c.slice(prefix.length)),
      new DecompressionStream('deflate-raw'),
    );
    json = new TextDecoder().decode(bytes);
  } catch {
    throw new BackupError('Mã chuyển bị hỏng hoặc chép thiếu.');
  }
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    throw new BackupError('Mã chuyển bị hỏng.');
  }
  if (prefix === TRANSFER_PREFIX && isObj(raw) && isObj(raw.data)) {
    try {
      raw = { ...raw, data: { ...raw.data, cards: unpackCards(raw.cardsPacked as PackedCards) } };
    } catch {
      throw new BackupError('Mã chuyển bị hỏng.');
    }
  }
  return parseBackup(raw);
}

/**
 * Bỏ bớt dữ liệu không cần thiết để mã chuyển ngắn nhất có thể (vừa một mã QR):
 * bỏ ghi chú duyệt nội dung và nhật ký lỗi đã sửa.
 */
export function slimForTransfer(d: BackupData): BackupData {
  return { ...d, reviews: [], mistakes: d.mistakes.filter((m) => !m.fixed) };
}

/** Có nên nhắc sao lưu không: đã nhiều tiến độ và lâu chưa sao lưu. */
export function shouldRemindBackup(
  d: Pick<BackupData, 'cards' | 'units' | 'activity'>,
  lastBackupAt: number | undefined,
  now: number,
): boolean {
  const amount = d.cards.length + d.units.length * 20 + d.activity.length * 5;
  if (amount < 60) return false;
  if (lastBackupAt === undefined) return true;
  return now - lastBackupAt > 14 * 24 * 3600 * 1000;
}
