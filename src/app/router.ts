/**
 * Router kiểu hash (#/duong-dan?x=1) — chạy được dưới mọi đường dẫn con
 * (GitHub Pages /hoc-tieng-nga/, Yandex Object Storage…) mà không cần cấu hình máy chủ.
 */
import { useEffect, useState } from 'preact/hooks';

export interface Route {
  path: string;
  segments: string[];
  query: URLSearchParams;
}

export function parseHash(hash: string): Route {
  const raw = hash.replace(/^#/, '') || '/';
  const [p = '/', q = ''] = raw.split('?');
  const path = p.startsWith('/') ? p : `/${p}`;
  return {
    path,
    segments: path.split('/').filter(Boolean).map(decodeURIComponent),
    query: new URLSearchParams(q),
  };
}

export function href(path: string, query?: Record<string, string>): string {
  const qs = query ? `?${new URLSearchParams(query).toString()}` : '';
  return `#${path}${qs}`;
}

export function navigate(path: string, query?: Record<string, string>): void {
  location.hash = href(path, query);
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseHash(location.hash));
  useEffect(() => {
    const on = () => setRoute(parseHash(location.hash));
    window.addEventListener('hashchange', on);
    // Hash có thể đã đổi giữa lần render đầu và lúc gắn listener.
    on();
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}
