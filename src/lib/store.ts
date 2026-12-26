/**
 * Điểm truy cập duy nhất tới ProgressStore trong app.
 * Mặc định IndexedDB; nếu trình duyệt chặn (chế độ riêng tư cũ…) thì dùng bộ nhớ tạm và báo người dùng.
 */
import { createContext } from 'preact';
import { useContext, useEffect, useState } from 'preact/hooks';
import { IdbProgressStore } from './storage/idb-store';
import { MemoryProgressStore } from './storage/memory-store';
import { DEFAULT_SETTINGS, type ProgressStore, type Settings } from './storage/types';
import { track } from './analytics';

let store: ProgressStore | null = null;
export let storageIsPersistent = true;

export async function initStore(): Promise<ProgressStore> {
  if (store) return store;
  try {
    if (!('indexedDB' in window)) throw new Error('no idb');
    const s = new IdbProgressStore();
    await s.getSettings(); // thử mở CSDL
    store = s;
  } catch {
    storageIsPersistent = false;
    store = new MemoryProgressStore();
  }
  return store;
}

export function getStore(): ProgressStore {
  if (!store) throw new Error('Store chưa khởi tạo');
  return store;
}

/* ---------------- Cài đặt ---------------- */

type Listener = (s: Settings) => void;
let settings: Settings = { ...DEFAULT_SETTINGS };
const listeners = new Set<Listener>();

export function applySettingsToDocument(s: Settings): void {
  const root = document.documentElement;
  if (s.theme === 'system') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', s.theme);
  root.setAttribute('data-readable', String(s.readableFont));
  root.style.setProperty('--font-scale', String(s.fontScale));
  applyMotion(s.motion);
  try {
    // Lưu nhanh để áp dụng giao diện trước khi JS tải xong lần sau (không phải dữ liệu cá nhân).
    localStorage.setItem(
      'htn-theme',
      JSON.stringify({
        theme: s.theme,
        readable: s.readableFont,
        scale: s.fontScale,
        motion: s.motion,
      }),
    );
  } catch {
    /* bỏ qua */
  }
}

/* ---------------- Chuyển động ---------------- */

let motionChoice: Settings['motion'] = 'system';
let motionQuery: MediaQueryList | null = null;

/** Hệ thống có yêu cầu giảm chuyển động không. */
function systemReduces(): boolean {
  if (typeof matchMedia !== 'function') return false;
  motionQuery ??= matchMedia('(prefers-reduced-motion: reduce)');
  return motionQuery.matches;
}

/** Có nên giảm chuyển động không, theo cài đặt và hệ thống. */
export function reducedMotion(choice: Settings['motion'] = motionChoice): boolean {
  return choice === 'reduce' || (choice === 'system' && systemReduces());
}

/**
 * Đặt `data-motion="reduce" | "full"` trên <html>; CSS chỉ chạy hiệu ứng khi là "full".
 * Với «theo hệ thống», theo dõi thay đổi của hệ thống để cập nhật ngay.
 */
function applyMotion(choice: Settings['motion']): void {
  motionChoice = choice;
  const set = () =>
    document.documentElement.setAttribute('data-motion', reducedMotion() ? 'reduce' : 'full');
  set();
  systemReduces(); // tạo motionQuery nếu trình duyệt hỗ trợ
  if (motionQuery && !motionListening) {
    motionListening = true;
    motionQuery.addEventListener?.('change', set);
  }
}
let motionListening = false;

/**
 * Cài đặt đang chờ ghi vào IndexedDB. Ghi IndexedDB là bất đồng bộ: đóng hoặc tải lại trang ngay sau khi đổi cài đặt
 * có thể huỷ giao dịch, và lần mở sau sẽ đọc giá trị cũ rồi ghi đè cả bản sao «htn-theme» mới (DECISIONS mục 42).
 * Vì vậy giữ bản cài đặt mới trong localStorage tới khi IndexedDB ghi xong; lúc khởi động, còn bản này thì dùng nó.
 */
const PENDING_KEY = 'htn-settings-pending';

/** Gộp cài đặt đọc từ kho với bản đang chờ ghi (chuỗi JSON từ localStorage); bản chờ hỏng thì bỏ qua. */
export function recoverPendingSettings(stored: Settings, pending: string | null): Settings | null {
  if (!pending) return null;
  try {
    const p: unknown = JSON.parse(pending);
    if (!p || typeof p !== 'object' || Array.isArray(p)) return null;
    const out = { ...stored };
    for (const k of Object.keys(stored) as (keyof Settings)[])
      if (k in p && typeof (p as Settings)[k] === typeof stored[k])
        (out as Record<string, unknown>)[k] = (p as Settings)[k];
    return out;
  } catch {
    return null;
  }
}

function pendingStorage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

/**
 * Đọc cài đặt từ kho và áp dụng. `startup`: lần mở app — khôi phục cài đặt chưa kịp ghi ở lần trước. Các lần gọi khác
 * (sau khi xoá dữ liệu, nhập sao lưu) coi kho là nguồn đúng và bỏ bản chờ cũ.
 */
export async function loadSettings(opts: { startup?: boolean } = {}): Promise<Settings> {
  const ls = pendingStorage();
  let s = await getStore().getSettings();
  if (opts.startup) {
    const recovered = recoverPendingSettings(s, ls?.getItem(PENDING_KEY) ?? null);
    if (recovered) {
      s = recovered;
      await getStore().saveSettings(s);
    }
  }
  ls?.removeItem(PENDING_KEY);
  settings = s;
  applySettingsToDocument(settings);
  listeners.forEach((l) => l(settings));
  return settings;
}

export async function updateSettings(patch: Partial<Settings>): Promise<void> {
  if (patch.asr === true && !settings.asr) track('Bật chấm phát âm');
  if (patch.ruKeyboard && patch.ruKeyboard !== settings.ruKeyboard)
    track('Đổi bàn phím Nga', { che_do: patch.ruKeyboard });
  const next = { ...settings, ...patch };
  settings = next;
  applySettingsToDocument(settings);
  listeners.forEach((l) => l(settings));
  const ls = pendingStorage();
  try {
    ls?.setItem(PENDING_KEY, JSON.stringify(next));
  } catch {
    /* bộ nhớ đầy hoặc bị chặn: vẫn ghi IndexedDB như cũ */
  }
  await getStore().saveSettings(next);
  // Chỉ xoá khi không có lần đổi nào mới hơn đang chờ ghi.
  if (settings === next) ls?.removeItem(PENDING_KEY);
}

export function useSettings(): Settings {
  const [s, setS] = useState(settings);
  useEffect(() => {
    listeners.add(setS);
    setS(settings);
    return () => {
      listeners.delete(setS);
    };
  }, []);
  return s;
}

export function currentSettings(): Settings {
  return settings;
}

/* ---------------- Thông báo thay đổi tiến độ ---------------- */

const progressListeners = new Set<() => void>();
let version = 0;
export function notifyProgress(): void {
  version++;
  progressListeners.forEach((l) => l());
}
/** Giá trị tăng mỗi khi tiến độ thay đổi — dùng làm dependency để tải lại dữ liệu. */
export function useProgressVersion(): number {
  const [v, setV] = useState(version);
  useEffect(() => {
    const l = () => setV(version);
    progressListeners.add(l);
    return () => {
      progressListeners.delete(l);
    };
  }, []);
  return v;
}

export const StoreContext = createContext<ProgressStore | null>(null);
export function useStore(): ProgressStore {
  const s = useContext(StoreContext);
  if (!s) throw new Error('StoreContext chưa có');
  return s;
}
