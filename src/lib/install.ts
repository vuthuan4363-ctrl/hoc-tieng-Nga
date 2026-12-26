/**
 * Cài app lên màn hình chính (UX2-6).
 * - `detectPlatform`: đoán máy từ User-Agent để mở sẵn đúng phần hướng dẫn (chỉ đọc trên máy, không gửi đi đâu).
 * - `isStandalone`: app đang chạy dạng đã cài (không hiện lời mời cài nữa).
 * - Giữ sự kiện `beforeinstallprompt` (Chrome, Edge, Samsung Internet trên Android và máy tính) để nút «Cài đặt app»
 *   mở hộp cài của trình duyệt. Safari không có sự kiện này: chỉ hướng dẫn bằng các bước.
 * - Lời mời cài hiện MỘT lần sau khi học xong Unit đầu tiên; cờ «đã mời» lưu trong IndexedDB (meta).
 */
import type { ProgressStore } from './storage/types';

export type Platform = 'ios' | 'android' | 'other';

/** iPadOS 13+ tự xưng là Macintosh, nên nhận thêm bằng màn hình cảm ứng nhiều điểm. */
export function detectPlatform(ua: string, maxTouchPoints = 0): Platform {
  if (/iPhone|iPad|iPod/i.test(ua)) return 'ios';
  if (/Macintosh/i.test(ua) && maxTouchPoints > 1) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  return 'other';
}

export function currentPlatform(): Platform {
  if (typeof navigator === 'undefined') return 'other';
  return detectPlatform(navigator.userAgent, navigator.maxTouchPoints || 0);
}

export function isStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = navigator as Navigator & { standalone?: boolean };
  return (
    nav.standalone === true ||
    (typeof window.matchMedia === 'function' &&
      window.matchMedia('(display-mode: standalone)').matches)
  );
}

/** Sự kiện cài của Chromium (chưa có trong lib.dom). */
interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let deferred: InstallPromptEvent | null = null;
let installed = false;
let listening = false;
const subs = new Set<() => void>();
const notify = () => subs.forEach((f) => f());

/** Gọi một lần lúc khởi động app: sự kiện có thể đến trước khi trang hướng dẫn mở. */
export function listenInstallPrompt() {
  if (listening || typeof window === 'undefined') return;
  listening = true;
  window.addEventListener('beforeinstallprompt', (e) => {
    // Không để trình duyệt tự hiện thanh cài: chỉ mở khi người học bấm nút.
    e.preventDefault();
    deferred = e as InstallPromptEvent;
    notify();
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    installed = true;
    notify();
  });
}

export function canPromptInstall(): boolean {
  return deferred !== null;
}

export function justInstalled(): boolean {
  return installed;
}

export function onInstallChange(f: () => void): () => void {
  subs.add(f);
  return () => void subs.delete(f);
}

export async function promptInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  const ev = deferred;
  if (!ev) return 'unavailable';
  // Mỗi sự kiện chỉ dùng được một lần.
  deferred = null;
  notify();
  await ev.prompt();
  const { outcome } = await ev.userChoice;
  return outcome;
}

export const INSTALL_OFFER_KEY = 'installOfferShown';

/**
 * Có nên mời cài lúc này không (gọi khi vừa đạt bài kiểm tra cuối Unit). Nếu có thì ghi luôn cờ «đã mời»,
 * để lời mời chỉ hiện một lần dù người học đóng ngay.
 */
export async function takeInstallOffer(
  store: Pick<ProgressStore, 'getMeta' | 'setMeta'>,
  standalone = isStandalone(),
): Promise<boolean> {
  if (standalone) return false;
  if (await store.getMeta<string>(INSTALL_OFFER_KEY)) return false;
  await store.setMeta(INSTALL_OFFER_KEY, new Date().toISOString());
  return true;
}
