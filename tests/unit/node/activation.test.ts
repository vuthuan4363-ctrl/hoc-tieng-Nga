// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { COMMAND_WINDOW_MS } from '../../../server/activation/core';
import {
  b64u,
  generateAdminKey,
  signCommand,
  signInvite,
  verifyInvite,
  type AdminCommand,
  type SignedFields,
} from '../../../src/lib/access/token';
import { memoryServer } from '../../server/memoryServer';

const key = await generateAdminKey();
const other = await generateAdminKey();
const dev = () => b64u(crypto.getRandomValues(new Uint8Array(16)));

async function code(c: { expires?: string | null; noActivation?: boolean; secret?: string } = {}) {
  const { token, id } = await signInvite(c.secret ?? key.secret, {
    expires: c.expires ?? null,
    note: 'chị Lan',
    noActivation: c.noActivation ?? false,
  });
  const v = await verifyInvite(
    token,
    (c.secret ?? key.secret) === key.secret ? key.publicKey : other.publicKey,
  );
  if (!v.ok) throw new Error('sign');
  return { id, fields: v.fields };
}

function client(now = () => Date.now()) {
  const srv = memoryServer(key.publicKey, now);
  const post = async (path: string, body: unknown) => {
    const r = await srv.handle(
      new Request(`https://kich-hoat.test${path}`, { method: 'POST', body: JSON.stringify(body) }),
    );
    return { status: r.status, body: (await r.json()) as Record<string, unknown> };
  };
  const activate = (fields: SignedFields, device: string) =>
    post('/activate', { code: fields, device });
  const check = (fields: SignedFields, device?: string) => post('/check', { code: fields, device });
  const admin = async (
    op: AdminCommand['op'],
    ids: string[],
    o: { ts?: number; secret?: string } = {},
  ) => {
    const cmd = { op, ids, ts: o.ts ?? now() };
    return post('/admin', { cmd, sig: await signCommand(o.secret ?? key.secret, cmd) });
  };
  return { ...srv, post, activate, check, admin };
}

describe('máy chủ kích hoạt', () => {
  it('máy đầu tiên kích hoạt được; máy thứ hai bị từ chối; máy đầu kích hoạt lại vẫn được', async () => {
    const s = client();
    const { fields } = await code();
    const a = dev();
    const b = dev();
    expect((await s.activate(fields, a)).body).toEqual({ ok: true });
    expect((await s.activate(fields, b)).body).toEqual({ ok: false, error: 'other-device' });
    expect((await s.activate(fields, a)).body).toEqual({ ok: true });
    expect((await s.check(fields, a)).body).toEqual({ ok: true });
    expect((await s.check(fields, b)).body).toEqual({ ok: false, error: 'other-device' });
  });

  it('hai máy kích hoạt cùng lúc: chỉ một máy được', async () => {
    const s = client();
    const { fields } = await code();
    const res = await Promise.all(Array.from({ length: 8 }, () => s.activate(fields, dev())));
    expect(res.filter((r) => r.body.ok).length).toBe(1);
  });

  it('chữ ký giả, mã hết hạn, yêu cầu sai dạng: bị từ chối, không ghi gì', async () => {
    const s = client();
    const fake = await code({ secret: other.secret });
    expect((await s.activate(fake.fields, dev())).body).toEqual({
      ok: false,
      error: 'bad-signature',
    });
    const old = await code({ expires: '2025-02-01' });
    expect((await s.activate(old.fields, dev())).body).toEqual({ ok: false, error: 'expired' });
    const { fields } = await code();
    expect((await s.activate(fields, 'ngắn')).body).toMatchObject({ error: 'bad-request' });
    expect((await s.post('/activate', 'x')).status).toBe(400);
    expect(s.dump()).toEqual([]);
  });

  it('chỉ lưu bốn trường: mã định danh, mã thiết bị, thời điểm kích hoạt, thu hồi', async () => {
    const s = client(() => 1_800_000_000_000);
    const { id, fields } = await code();
    const a = dev();
    await s.activate(fields, a);
    expect(s.dump()).toEqual([
      { id, device: a, activated_at: 1_800_000_000_000, revoked_at: null },
    ]);
    expect(JSON.stringify(s.dump())).not.toContain('Lan');
  });

  it('gỡ khoá thiết bị: máy cũ bị báo đã gỡ, máy mới vào được', async () => {
    const s = client();
    const { id, fields } = await code();
    const a = dev();
    const b = dev();
    await s.activate(fields, a);
    expect((await s.admin('unbind', [id])).body).toMatchObject({
      ok: true,
      codes: [{ id, activatedAt: null }],
    });
    expect((await s.check(fields, a)).body).toEqual({ ok: false, error: 'released' });
    expect((await s.activate(fields, b)).body).toEqual({ ok: true });
    expect((await s.activate(fields, a)).body).toEqual({ ok: false, error: 'other-device' });
  });

  it('thu hồi ngay: máy đang dùng bị khoá; mã chưa kích hoạt cũng không kích hoạt được', async () => {
    const s = client();
    const used = await code();
    const unused = await code();
    const a = dev();
    await s.activate(used.fields, a);
    const r = await s.admin('revoke', [used.id, unused.id]);
    expect(r.body).toMatchObject({ ok: true });
    expect((await s.check(used.fields, a)).body).toEqual({ ok: false, error: 'revoked' });
    expect((await s.activate(unused.fields, dev())).body).toEqual({ ok: false, error: 'revoked' });
    // Gỡ khoá không mở lại mã đã thu hồi.
    await s.admin('unbind', [used.id]);
    expect((await s.activate(used.fields, dev())).body).toEqual({ ok: false, error: 'revoked' });
  });

  it('mã không cần kích hoạt: không gắn thiết bị, vẫn thu hồi được', async () => {
    const s = client();
    const c = await code({ noActivation: true });
    expect((await s.activate(c.fields, dev())).body).toEqual({ ok: true });
    expect((await s.activate(c.fields, dev())).body).toEqual({ ok: true });
    expect((await s.check(c.fields)).body).toEqual({ ok: true });
    await s.admin('revoke', [c.id]);
    expect((await s.check(c.fields)).body).toEqual({ ok: false, error: 'revoked' });
  });

  it('lệnh quản lý: phải có chữ ký khoá quản lý và còn trong 5 phút', async () => {
    const s = client();
    const { id, fields } = await code();
    await s.activate(fields, dev());
    expect((await s.admin('revoke', [id], { secret: other.secret })).status).toBe(403);
    expect(
      (await s.admin('revoke', [id], { ts: Date.now() - COMMAND_WINDOW_MS - 1000 })).body,
    ).toEqual({
      ok: false,
      error: 'stale',
    });
    // Sửa lệnh đã ký (đổi op) cũng không được.
    const cmd = { op: 'status' as const, ids: [id], ts: Date.now() };
    const sig = await signCommand(key.secret, cmd);
    expect((await s.post('/admin', { cmd: { ...cmd, op: 'revoke' }, sig })).status).toBe(403);
    const st = await s.post('/admin', { cmd, sig });
    expect(st.body).toMatchObject({ ok: true, codes: [{ id, revokedAt: null }] });
    expect(JSON.stringify(st.body)).not.toMatch(/device/);
  });

  it('GET /health, CORS, đường dẫn lạ', async () => {
    const s = client();
    const h = await s.handle(new Request('https://kich-hoat.test/health'));
    expect(await h.text()).toContain('OK');
    expect(h.headers.get('access-control-allow-origin')).toBe('*');
    const o = await s.handle(new Request('https://kich-hoat.test/activate', { method: 'OPTIONS' }));
    expect(o.status).toBe(204);
    expect((await s.post('/khac', {})).status).toBe(404);
  });
});
