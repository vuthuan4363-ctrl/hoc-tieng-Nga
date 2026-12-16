/**
 * Điểm truy cập duy nhất tới ProgressStore trong app.
 * Mặc định IndexedDB; nếu trình duyệt chặn (chế độ riêng tư cũ…) thì dùng bộ nhớ tạm và báo người dùng.
 */
import { createContext } from 'preact';
import { useContext, useEffect, useState } from 'preact/hooks';
import { IdbProgressStore } from './storage/idb-store';
import { MemoryProgressStore } from './storage/memory-store';
import { DEFAULT_SETTINGS, type ProgressStore, type Settings } from './storage/types';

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
  try {
    // Lưu nhanh để áp dụng giao diện trước khi JS tải xong lần sau (không phải dữ liệu cá nhân).
    localStorage.setItem(
      'htn-theme',
      JSON.stringify({ theme: s.theme, readable: s.readableFont, scale: s.fontScale }),
    );
  } catch {
    /* bỏ qua */
  }
}

export async function loadSettings(): Promise<Settings> {
  settings = await getStore().getSettings();
  applySettingsToDocument(settings);
  listeners.forEach((l) => l(settings));
  return settings;
}

export async function updateSettings(patch: Partial<Settings>): Promise<void> {
  settings = { ...settings, ...patch };
  applySettingsToDocument(settings);
  listeners.forEach((l) => l(settings));
  await getStore().saveSettings(settings);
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
