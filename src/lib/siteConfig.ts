/**
 * Cấu hình do chủ dự án sửa, không cần biết code: `public/config/site.json` (hướng dẫn: docs/ADMIN.md).
 * Đọc lúc chạy (không đóng gói vào JS) để lần triển khai sau có hiệu lực ngay. Bản đọc được gần nhất được giữ
 * trong localStorage, để khi offline vẫn biết địa chỉ góp ý.
 */

export interface AnalyticsConfig {
  /** Hiện chỉ hỗ trợ Umami (DECISIONS mục 60). */
  provider: 'umami';
  /** Mã website trong bảng điều khiển Umami (UUID). Để trống thì không gửi gì. */
  websiteId: string;
  /** Địa chỉ máy chủ nhận số liệu, ví dụ lấy từ «Tracking code» của Umami Cloud. */
  host: string;
  /** Không đếm khi web chạy ở các tên miền chứa một trong các chuỗi này (ví dụ bản đặt tại Nga). */
  disabledHosts: string[];
}

export interface SiteConfig {
  /** Email hoặc đường link để người chưa có mã liên hệ. Trống thì ẩn dòng «Chưa có mã?». */
  contact: string;
  /** Email nhận góp ý. Trống thì ẩn nút «Gửi qua email». */
  feedbackEmail: string;
  /** owner/repo trên GitHub để mở trang tạo Issue. Trống thì ẩn nút GitHub. */
  githubRepo: string;
  /** Địa chỉ web, dùng để in link mời. */
  siteUrls: string[];
  analytics: AnalyticsConfig;
  /**
   * Khoá công khai Ed25519 của người quản lý (base64url, 43 ký tự), lấy ở trang #/admin/invites. Web dùng nó để kiểm tra
   * chữ ký của mã mời (DECISIONS mục 63). Trống thì chỉ nhận mã cũ dạng NGA-XXXX-XXXX.
   */
  invitePublicKey: string;
  /**
   * Máy chủ kích hoạt mã mời (DECISIONS mục 63), ví dụ https://htn-activation.ten.workers.dev. Trống thì mã ký số
   * chỉ được kiểm tra trên máy, chưa gắn với thiết bị.
   */
  activation: { url: string };
}

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  contact: '',
  feedbackEmail: '',
  githubRepo: '',
  siteUrls: [],
  analytics: { provider: 'umami', websiteId: '', host: '', disabledHosts: [] },
  invitePublicKey: '',
  activation: { url: '' },
};

const CACHE_KEY = 'htn-site-config';
const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
/** `{ url: "https://…" }` → địa chỉ không có dấu / cuối; sai dạng thì rỗng. */
function httpsUrl(x: unknown): string {
  const u = str((x as { url?: unknown } | null)?.url);
  return /^https:\/\/[^/\s]+(\/[^\s]*)?$/.test(u) ? u.replace(/\/+$/, '') : '';
}

/** Đọc file cấu hình một cách khoan dung: trường sai kiểu thì dùng giá trị mặc định. */
export function parseSiteConfig(x: unknown): SiteConfig {
  const o = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>;
  const a = (o.analytics && typeof o.analytics === 'object' ? o.analytics : {}) as Record<
    string,
    unknown
  >;
  const list = (v: unknown) => (Array.isArray(v) ? v.map(str).filter(Boolean) : []);
  return {
    contact: str(o.contact),
    feedbackEmail: str(o.feedbackEmail),
    githubRepo: /^[\w.-]+\/[\w.-]+$/.test(str(o.githubRepo)) ? str(o.githubRepo) : '',
    siteUrls: list(o.siteUrls),
    analytics: {
      provider: 'umami',
      websiteId: str(a.websiteId),
      host: /^https:\/\/[^/\s]+/.test(str(a.host)) ? str(a.host).replace(/\/+$/, '') : '',
      disabledHosts: list(a.disabledHosts),
    },
    invitePublicKey: /^[A-Za-z0-9_-]{43}$/.test(str(o.invitePublicKey))
      ? str(o.invitePublicKey)
      : '',
    activation: { url: httpsUrl(o.activation) },
  };
}

let current: Promise<SiteConfig> | null = null;

/** Bản đã lưu lần trước (đồng bộ, không gọi mạng); null nếu chưa có. */
export function cachedSiteConfig(): SiteConfig | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? parseSiteConfig(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function loadSiteConfig(): Promise<SiteConfig> {
  current ??= fetch('./config/site.json', { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
    .then((j: unknown) => {
      const c = parseSiteConfig(j);
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(c));
      } catch {
        /* bộ nhớ bị chặn: bỏ qua */
      }
      return c;
    })
    .catch(() => {
      try {
        return parseSiteConfig(JSON.parse(localStorage.getItem(CACHE_KEY) ?? 'null'));
      } catch {
        return DEFAULT_SITE_CONFIG;
      }
    });
  return current;
}
