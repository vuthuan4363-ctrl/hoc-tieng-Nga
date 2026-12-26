/**
 * Cloudflare Worker: máy chủ kích hoạt mã mời. Triển khai bằng .github/workflows/deploy-activation.yml
 * (hướng dẫn: docs/ADMIN.md mục 6). Không ghi nhật ký yêu cầu (observability tắt trong wrangler.toml).
 */
import { createHandler } from './core';
import { d1Store, type D1Like } from './d1';

interface Env {
  DB: D1Like;
  ADMIN_PUBLIC_KEY: string;
}

export default {
  fetch(req: Request, env: Env): Promise<Response> {
    return createHandler({ store: d1Store(env.DB), publicKey: env.ADMIN_PUBLIC_KEY })(req);
  },
};
