/**
 * Mã mời cho e2e: thay `config/invites.json` của bản build bằng danh sách mã thử (bản băm sinh lúc chạy test),
 * và mặc định đánh dấu trình duyệt đã nhập mã để các test khác vào thẳng app.
 */
import type { BrowserContext } from '@playwright/test';
import { hashCode, type InviteFile } from '../../src/lib/access/invite';

export const TEST_CODES = {
  ok: 'NGA-TEST-CQDE',
  expired: 'NGA-EXPR-DHHH',
  revoked: 'NGA-RVKD-MMMM',
} as const;
export const TEST_OK_ID = 'itest01';
const SALT = '0123456789abcdef0123456789abcdef';

let cached: InviteFile | null = null;
export async function testInvites(): Promise<InviteFile> {
  if (cached) return cached;
  const h = (c: string) => hashCode(c.replace(/^NGA-|-/g, ''), SALT, 1000);
  cached = {
    version: 1,
    algorithm: 'PBKDF2-SHA256',
    iterations: 1000,
    salt: SALT,
    codes: [
      { id: TEST_OK_ID, hash: await h(TEST_CODES.ok), created: '2026-12-26' },
      {
        id: 'itest02',
        hash: await h(TEST_CODES.expired),
        created: '2019-12-01',
        expires: '2020-01-01',
      },
      {
        id: 'itest03',
        hash: await h(TEST_CODES.revoked),
        created: '2026-12-01',
        revoked: '2026-12-20',
      },
    ],
  };
  return cached;
}

/** Danh sách mã thử; `unlocked` thì coi như đã nhập mã TEST_CODES.ok trên trình duyệt này. */
export async function setupAccess(
  context: BrowserContext,
  { unlocked = true, invites }: { unlocked?: boolean; invites?: InviteFile } = {},
) {
  const file = invites ?? (await testInvites());
  await context.route('**/config/invites.json', (route) =>
    route.fulfill({ json: file, headers: { 'cache-control': 'no-store' } }),
  );
  if (unlocked)
    await context.addInitScript((id) => {
      if (!localStorage.getItem('htn-access'))
        localStorage.setItem('htn-access', JSON.stringify({ id, at: Date.now() }));
    }, TEST_OK_ID);
}
