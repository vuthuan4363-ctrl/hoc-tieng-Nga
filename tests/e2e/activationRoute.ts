/**
 * Máy chủ kích hoạt cho e2e: chính lõi máy chủ (`server/activation/core.ts`) với lớp D1 trên SQLite trong bộ nhớ,
 * chạy trong tiến trình test. Trình duyệt gọi `ACTIVATION_URL`; Playwright chuyển yêu cầu vào lõi và trả lời.
 */
import type { BrowserContext, Route } from '@playwright/test';
import { memoryServer } from '../server/memoryServer';
import { TEST_ADMIN_PUBLIC, setupAccess } from './access';

export const ACTIVATION_URL = 'https://kich-hoat.example.test';

export interface TestServer extends ReturnType<typeof memoryServer> {
  /** Đường dẫn các yêu cầu đã nhận (không có nội dung). */
  calls: string[];
  /** true: giả lập không kết nối được máy chủ. */
  down: boolean;
}

export function newTestServer(): TestServer {
  return { ...memoryServer(TEST_ADMIN_PUBLIC), calls: [], down: false };
}

export async function serveActivation(route: Route, srv: TestServer) {
  if (srv.down) return route.abort('internetdisconnected');
  const req = route.request();
  const url = req.url();
  if (req.method() !== 'OPTIONS') srv.calls.push(`${req.method()} ${new URL(url).pathname}`);
  const body = req.method() === 'GET' || req.method() === 'OPTIONS' ? undefined : req.postData();
  const res = await srv.handle(
    new Request(url, { method: req.method(), headers: req.headers(), body: body ?? undefined }),
  );
  return route.fulfill({
    status: res.status,
    headers: Object.fromEntries(res.headers.entries()),
    body: Buffer.from(await res.arrayBuffer()),
  });
}

/**
 * Một «thiết bị» khác: ngữ cảnh trình duyệt mới, chưa có mã, cùng máy chủ kích hoạt.
 * Mọi request ra ngoài khác đều bị chặn và ghi vào danh sách trả về (phải rỗng cuối test).
 */
export async function setupDevice(context: BrowserContext, srv: TestServer, origin: string) {
  const external: string[] = [];
  await context.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(origin) || url.startsWith('data:') || url.startsWith('blob:'))
      return route.fallback();
    if (url.startsWith(`${ACTIVATION_URL}/`)) return serveActivation(route, srv);
    external.push(url);
    return route.abort('blockedbyclient');
  });
  await setupAccess(context, { unlocked: false, activationUrl: ACTIVATION_URL });
  return external;
}
