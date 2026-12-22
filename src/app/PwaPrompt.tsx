/**
 * Đăng ký service worker và hiện hai loại thông báo (người dùng tự quyết, không tự tải lại giữa bài):
 * - Thanh «Đã có phiên bản mới — Tải lại» nằm ngay dưới thanh trên (dính theo khi cuộn): `UpdateBar`.
 * - Ghi chú «Ứng dụng đã sẵn sàng dùng offline» chỉ hiện MỘT lần duy nhất (lần cài đầu), dạng thanh
 *   mỏng trong thanh trên — nằm trong luồng trang nên không che nội dung — tự ẩn sau 10 giây
 *   hoặc khi bấm Đóng: `OfflineReadyBar`. Cờ «đã báo» lưu trong localStorage (không phải dữ liệu cá nhân).
 * `useBottomNavHeight` ghi chiều cao thật của thanh đáy vào `--bottom-nav-real` cho phần đệm cuối trang.
 */
import { CloudCheck, RefreshCw, X } from 'lucide-preact';
import type { RefObject } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { Button } from '../components/ui';
import s from './Layout.module.css';

interface PwaState {
  needRefresh: boolean;
  offlineReady: boolean;
}

let state: PwaState = { needRefresh: false, offlineReady: false };
let updateSW: ((reload?: boolean) => Promise<void>) | null = null;
let started = false;
const listeners = new Set<(s: PwaState) => void>();

function set(patch: Partial<PwaState>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l(state));
}

function start() {
  if (started || import.meta.env.DEV || !('serviceWorker' in navigator)) return;
  started = true;
  void import('virtual:pwa-register').then(({ registerSW }) => {
    updateSW = registerSW({
      onNeedRefresh: () => set({ needRefresh: true, offlineReady: false }),
      onOfflineReady: () => set({ offlineReady: true }),
    });
  });
}

function usePwa(): PwaState {
  const [st, setSt] = useState(state);
  useEffect(() => {
    start();
    listeners.add(setSt);
    return () => void listeners.delete(setSt);
  }, []);
  return st;
}

/** Thanh báo có phiên bản mới, đặt trong thanh trên. */
export function UpdateBar() {
  const { needRefresh } = usePwa();
  const [busy, setBusy] = useState(false);
  if (!needRefresh) return null;
  return (
    <div class={s.updateBar} role="status">
      <div class={s.updateIn}>
        <RefreshCw size={18} aria-hidden="true" />
        <span>Đã có phiên bản mới</span>
        <Button
          variant="primary"
          small
          disabled={busy}
          onClick={() => {
            setBusy(true);
            // Kích hoạt service worker mới rồi tải lại trang; nếu không có SW chờ thì tải lại thường.
            if (updateSW) void updateSW(true);
            else location.reload();
          }}
        >
          Tải lại
        </Button>
        <Button
          variant="ghost"
          small
          iconOnly
          aria-label="Để sau"
          onClick={() => set({ needRefresh: false })}
        >
          <X size={18} aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

const OFFLINE_SHOWN = 'htn-offline-ready-shown';
const OFFLINE_SECONDS = 10;

function offlineShown(): boolean {
  try {
    return localStorage.getItem(OFFLINE_SHOWN) === '1';
  } catch {
    return false;
  }
}

function markOfflineShown() {
  try {
    localStorage.setItem(OFFLINE_SHOWN, '1');
  } catch {
    /* Trình duyệt chặn localStorage: chỉ báo trong phiên này. */
  }
}

/** Ghi chú «sẵn sàng offline»: chỉ một lần duy nhất, nằm trong thanh trên, tự ẩn. */
export function OfflineReadyBar() {
  const { offlineReady, needRefresh } = usePwa();
  // Quyết định một lần khi sự kiện đến: đã từng báo thì thôi.
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!offlineReady || needRefresh || offlineShown()) return;
    markOfflineShown();
    setShow(true);
    const tm = setTimeout(() => setShow(false), OFFLINE_SECONDS * 1000);
    return () => clearTimeout(tm);
  }, [offlineReady, needRefresh]);
  if (!show) return null;
  return (
    <div class={s.updateBar} role="status">
      <div class={s.updateIn}>
        <CloudCheck size={18} aria-hidden="true" />
        <span>Ứng dụng đã sẵn sàng dùng offline.</span>
        <Button variant="ghost" small onClick={() => setShow(false)}>
          Đóng
        </Button>
      </div>
    </div>
  );
}

/**
 * Ghi chiều cao thật của thanh điều hướng đáy vào biến CSS `--bottom-nav-real` (0 khi thanh bị ẩn
 * ở màn hình rộng) để phần đệm cuối trang luôn nằm phía trên nó.
 */
export function useBottomNavHeight(ref: RefObject<HTMLElement>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const root = document.documentElement;
    const apply = () => {
      const visible = getComputedStyle(el).display !== 'none';
      root.style.setProperty('--bottom-nav-real', `${visible ? el.offsetHeight : 0}px`);
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    window.addEventListener('resize', apply);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', apply);
    };
  }, [ref]);
}
