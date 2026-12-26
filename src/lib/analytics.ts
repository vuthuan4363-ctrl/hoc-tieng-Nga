/**
 * Đếm ẩn danh (DECISIONS mục 60): chỉ chạy khi chủ dự án đã điền mã site trong `public/config/site.json`
 * VÀ người học bấm «Đồng ý». Gửi tới đúng một máy chủ (Umami), không cookie, không mã định danh nào do app tạo.
 *
 * Không bao giờ gửi: nội dung người học gõ, ghi âm, tiến độ theo từng người, mã mời, mã định danh lâu dài.
 * Tắt hẳn (không hỏi, không gửi) khi: chưa cấu hình; múi giờ hay ngôn ngữ của trình duyệt thuộc Nga; trình duyệt
 * bật Do Not Track hoặc Global Privacy Control; web chạy ở tên miền trong `disabledHosts` (bản đặt tại Nga).
 *
 * Sự kiện được gộp trong bộ nhớ và gửi theo lô: lần đầu sau vài giây, sau đó tối đa vài lần mỗi phiên, và khi rời
 * trang. Offline thì bỏ, không lưu lại để gửi sau.
 */
import type { Route } from '../app/router';
import type { Goal } from './planner/types';
import { loadSiteConfig, type SiteConfig } from './siteConfig';

export const CONSENT_KEY = 'htn-analytics';
export type Consent = 'yes' | 'no';
export type BlockReason = 'off' | 'russia' | 'dnt' | 'host';

/** Múi giờ IANA có mã quốc gia RU trong zone1970.tab (gồm cả Europe/Simferopol, ghi RU,UA). */
export const RU_TIMEZONES = new Set([
  'Europe/Kaliningrad',
  'Europe/Moscow',
  'Europe/Simferopol',
  'Europe/Kirov',
  'Europe/Volgograd',
  'Europe/Astrakhan',
  'Europe/Saratov',
  'Europe/Ulyanovsk',
  'Europe/Samara',
  'Asia/Yekaterinburg',
  'Asia/Omsk',
  'Asia/Novosibirsk',
  'Asia/Barnaul',
  'Asia/Tomsk',
  'Asia/Novokuznetsk',
  'Asia/Krasnoyarsk',
  'Asia/Irkutsk',
  'Asia/Chita',
  'Asia/Yakutsk',
  'Asia/Khandyga',
  'Asia/Vladivostok',
  'Asia/Ust-Nera',
  'Asia/Magadan',
  'Asia/Sakhalin',
  'Asia/Srednekolymsk',
  'Asia/Kamchatka',
  'Asia/Anadyr',
  // Tên cũ, vẫn có trình duyệt trả về.
  'W-SU',
]);

export interface Env {
  timeZone: string;
  languages: readonly string[];
  doNotTrack: boolean;
  hostname: string;
}

export function currentEnv(): Env {
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean; msDoNotTrack?: string };
  const w = window as Window & { doNotTrack?: string };
  let timeZone = '';
  try {
    timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? '';
  } catch {
    /* trình duyệt cũ */
  }
  return {
    timeZone,
    languages: nav.languages?.length ? nav.languages : [nav.language],
    doNotTrack:
      nav.globalPrivacyControl === true ||
      nav.doNotTrack === '1' ||
      nav.doNotTrack === 'yes' ||
      w.doNotTrack === '1' ||
      nav.msDoNotTrack === '1',
    hostname: location.hostname,
  };
}

/** Lý do không đếm (null = được phép hỏi và đếm). Thứ tự: chưa cấu hình → Nga → DNT/GPC → tên miền. */
export function blockReason(cfg: SiteConfig, env: Env): BlockReason | null {
  const a = cfg.analytics;
  if (!a.websiteId || !a.host) return 'off';
  const lang = env.languages.map((l) => l.toLowerCase());
  if (RU_TIMEZONES.has(env.timeZone) || lang.some((l) => l === 'ru' || l === 'ru-ru'))
    return 'russia';
  if (env.doNotTrack) return 'dnt';
  if (a.disabledHosts.some((h) => h && env.hostname.toLowerCase().includes(h.toLowerCase())))
    return 'host';
  return null;
}

export function getConsent(): Consent | null {
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    return v === 'yes' || v === 'no' ? v : null;
  } catch {
    return null;
  }
}

/* ---------------- Đường dẫn gửi đi: chỉ phần định danh nội dung, không query, không mã mời ---------------- */

const DEEP: Record<string, number> = {
  unit: 3,
  exam: 3,
  library: 2,
  reference: 2,
  admin: 2,
  checkpoint: 2,
};
const KNOWN = new Set([
  '',
  'path',
  'learn',
  'games',
  'start',
  'placement',
  'goal',
  'checkpoint',
  'exam',
  'report',
  'listen',
  'library',
  'unit',
  'review',
  'mistakes',
  'dictionary',
  'reference',
  'settings',
  'import',
  'progress',
  'achievements',
  'demo',
  'about',
  'install',
  'more',
  'privacy',
  'feedback',
  'admin',
]);

/**
 * `#/unit/a1-03/vocab?x=…` → `/unit/a1-03/vocab`. Bỏ query (ô tìm từ điển, tham số trò chơi…), chỉ giữ số đoạn
 * cần để biết đang ở Unit / đề / truyện nào; đoạn lạ thành `/khac`.
 */
export function analyticsPath(route: Pick<Route, 'segments'>): string {
  const [first = '', ...rest] = route.segments;
  if (!KNOWN.has(first) || first === 'invite') return '/khac';
  const keep = (DEEP[first] ?? 1) - 1;
  const parts = [first, ...rest.slice(0, keep)].filter(Boolean);
  const safe = parts.every((p) => /^[a-z0-9-]{1,40}$/.test(p));
  return safe ? `/${parts.join('/')}` : `/${first}`;
}

/** Loại máy và trình duyệt thô (cho sự kiện lỗi), không đủ để nhận ra ai. */
export function coarseDevice(ua = navigator.userAgent): { thiet_bi: string; trinh_duyet: string } {
  const mobile = /Mobi|Android|iPhone|iPad/i.test(ua);
  const b = /Edg\//.test(ua)
    ? 'Edge'
    : /SamsungBrowser/.test(ua)
      ? 'Samsung'
      : /YaBrowser/.test(ua)
        ? 'Yandex'
        : /CriOS|Chrome\//.test(ua)
          ? 'Chrome'
          : /FxiOS|Firefox\//.test(ua)
            ? 'Firefox'
            : /Safari\//.test(ua)
              ? 'Safari'
              : 'Khác';
  return { thiet_bi: mobile ? 'điện thoại' : 'máy tính', trinh_duyet: b };
}

/** Giá trị chung của một mục tiêu: cấp đầu → cấp/kỳ thi đích, số tháng (làm tròn). */
export function goalEvent(g: Goal, today: string): EventData {
  const to = g.target.kind === 'level' ? g.target.level : g.target.exam;
  const months =
    g.deadline.kind === 'months'
      ? g.deadline.months
      : Math.max(
          0,
          Math.round((Date.parse(g.deadline.date) - Date.parse(today)) / (30.44 * 86_400_000)),
        );
  return { tu: g.fromLevel, den: to, lo_trinh: `${g.fromLevel} → ${to}`, so_thang: months };
}

/* ---------------- Hàng đợi và gửi ---------------- */

type EventData = Record<string, string | number | boolean>;
interface Queued {
  url: string;
  name?: string;
  data?: EventData;
  title?: string;
  referrer?: string;
}

const FIRST_FLUSH_MS = 5_000;
const FLUSH_EVERY_MS = 120_000;
export const MAX_FLUSHES = 6;
const MAX_QUEUE = 200;

let queue: Queued[] = [];
let cfg: SiteConfig | null = null;
let state: 'pending' | 'on' | 'off' = 'pending';
let flushes = 0;
let timer = 0;
let lastPath = '/';
let firstView = true;
let useBatch = true;

const send = (body: unknown, path: string) =>
  fetch(`${cfg!.analytics.host}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
    keepalive: true,
    credentials: 'omit',
    mode: 'cors',
    referrerPolicy: 'no-referrer',
  });

function payload(e: Queued) {
  return {
    type: 'event',
    payload: {
      website: cfg!.analytics.websiteId,
      hostname: location.hostname,
      language: navigator.language,
      screen: `${screen.width}x${screen.height}`,
      url: e.url,
      ...(e.title ? { title: e.title } : {}),
      ...(e.referrer ? { referrer: e.referrer } : {}),
      ...(e.name ? { name: e.name } : {}),
      ...(e.data ? { data: e.data } : {}),
    },
  };
}

export async function flush(): Promise<void> {
  if (state !== 'on' || !queue.length) return;
  if (!navigator.onLine) {
    queue = [];
    return;
  }
  if (flushes >= MAX_FLUSHES) {
    queue = [];
    return;
  }
  flushes++;
  const batch = queue.splice(0, queue.length).map(payload);
  try {
    if (useBatch) {
      const r = await send(batch, '/api/batch');
      if (r.status === 404 || r.status === 405) {
        // Máy chủ chưa có lệnh gửi theo lô: gửi từng sự kiện (vẫn tính là một lần gửi).
        useBatch = false;
        await Promise.all(batch.map((b) => send(b, '/api/send')));
      }
    } else await Promise.all(batch.map((b) => send(b, '/api/send')));
  } catch {
    /* lỗi mạng: bỏ lô này, không thử lại */
  }
}

function schedule(ms: number) {
  window.clearTimeout(timer);
  timer = window.setTimeout(() => {
    void flush().then(() => {
      if (state === 'on' && flushes < MAX_FLUSHES) schedule(FLUSH_EVERY_MS);
    });
  }, ms);
}

function push(e: Queued) {
  if (state === 'off') return;
  if (queue.length >= MAX_QUEUE) return;
  queue.push(e);
}

/** Ghi một sự kiện học (tên + giá trị chung). Không đồng ý / bị tắt thì bỏ qua. */
export function track(name: string, data?: EventData): void {
  push({ url: lastPath, name, data });
}

/** Ghi một lượt xem trang. */
export function pageview(route: Pick<Route, 'segments'>): void {
  lastPath = analyticsPath(route);
  let referrer: string | undefined;
  if (firstView) {
    firstView = false;
    // Chỉ gửi tên miền giới thiệu (không đường dẫn, không query), và chỉ khi đến từ trang khác.
    try {
      const r = document.referrer ? new URL(document.referrer) : null;
      if (r && r.origin !== location.origin) referrer = `${r.origin}/`;
    } catch {
      /* referrer lạ */
    }
  }
  push({ url: lastPath, title: lastPath, referrer });
}

function onHide() {
  if (document.visibilityState === 'hidden') {
    partClosed();
    void flush();
  }
}

let errorsHooked = false;
function hookErrors() {
  if (errorsHooked) return;
  errorsHooked = true;
  let n = 0;
  const report = (loai: string) => {
    if (++n > 3) return; // tránh dồn lỗi lặp lại
    track('Lỗi trang', { loai, ...coarseDevice() });
  };
  window.addEventListener('error', (e) =>
    report(e.error instanceof Error ? e.error.name : 'Error'),
  );
  window.addEventListener('unhandledrejection', (e) =>
    report(e.reason instanceof Error ? e.reason.name : 'Promise'),
  );
}

/**
 * Bật/tắt theo cấu hình, môi trường và lựa chọn của người học. Gọi khi mở app và khi người học đổi lựa chọn.
 * Trả về lý do bị tắt (nếu có) để trang Cài đặt giải thích.
 */
export async function initAnalytics(): Promise<BlockReason | null> {
  cfg = await loadSiteConfig();
  const reason = blockReason(cfg, currentEnv());
  const consent = getConsent();
  if (reason || consent === 'no') {
    state = 'off';
    queue = [];
    window.clearTimeout(timer);
    return reason;
  }
  if (consent === 'yes' && state !== 'on') {
    state = 'on';
    hookErrors();
    document.addEventListener('visibilitychange', onHide);
    const standalone =
      matchMedia('(display-mode: standalone)').matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    track('Mở web', { che_do: standalone ? 'đã cài như app' : 'trình duyệt' });
    schedule(FIRST_FLUSH_MS);
  }
  // consent === null: giữ hàng đợi trong bộ nhớ, chờ người học trả lời.
  return null;
}

/** Ghi lựa chọn của người học rồi bật/tắt ngay. */
export async function setConsent(v: Consent): Promise<void> {
  try {
    localStorage.setItem(CONSENT_KEY, v);
  } catch {
    /* bộ nhớ bị chặn: lựa chọn chỉ có hiệu lực tới khi đóng tab */
  }
  if (v === 'no') state = 'off';
  await initAnalytics();
}

/* ---------------- Phần Unit: bắt đầu / xong / bỏ dở ---------------- */

let openPart: { unit: string; part: string; done: boolean } | null = null;

export function partOpened(unit: string, part: string): void {
  if (openPart?.unit === unit && openPart.part === part) return;
  partClosed();
  openPart = { unit, part, done: false };
  track('Bắt đầu phần Unit', { unit, phan: part });
}

export function partDone(unit: string, part: string): void {
  track('Xong phần Unit', { unit, phan: part });
  if (openPart?.unit === unit && openPart.part === part) openPart.done = true;
}

export function partClosed(): void {
  if (openPart && !openPart.done)
    track('Bỏ dở phần Unit', { unit: openPart.unit, phan: openPart.part });
  openPart = null;
}

/** Chỉ cho test: đưa module về trạng thái ban đầu. */
export function _resetAnalytics(): void {
  queue = [];
  cfg = null;
  state = 'pending';
  flushes = 0;
  lastPath = '/';
  firstView = true;
  useBatch = true;
  openPart = null;
  window.clearTimeout(timer);
}

export const _queue = () => queue;
