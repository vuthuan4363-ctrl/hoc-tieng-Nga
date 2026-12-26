import { describe, expect, it } from 'vitest';
import {
  addMonths,
  b64u,
  dayNumber,
  dayString,
  extractToken,
  fromB64u,
  generateAdminKey,
  isExpired,
  looksLikeToken,
  publicKeyOf,
  signCommand,
  signInvite,
  todayVN,
  verifyCommand,
  verifyFields,
  verifyInvite,
} from '../../src/lib/access/token';
import { mergeCodes, parseAdminFile, exportFile } from '../../src/lib/access/adminStore';

describe('ngày', () => {
  it('đổi qua lại số ngày', () => {
    expect(dayNumber('2025-01-01')).toBe(0);
    expect(dayString(dayNumber('2027-03-31'))).toBe('2027-03-31');
  });
  it('cộng tháng theo lịch, giữ ngày cuối tháng', () => {
    expect(addMonths('2026-12-26', 3)).toBe('2027-03-26');
    expect(addMonths('2027-01-31', 1)).toBe('2027-02-28');
    expect(addMonths('2028-01-31', 1)).toBe('2028-02-29');
    expect(addMonths('2026-08-31', 5)).toBe('2027-01-31');
  });
  it('hết hạn sau 23:59:59 giờ Việt Nam', () => {
    expect(isExpired(null)).toBe(false);
    expect(isExpired('2027-01-01', Date.parse('2027-01-01T16:59:59Z'))).toBe(false);
    expect(isExpired('2027-01-01', Date.parse('2027-01-01T17:00:00Z'))).toBe(true);
    expect(todayVN(Date.parse('2026-12-26T18:00:00Z'))).toBe('2026-12-27');
  });
});

describe('mã ký số', async () => {
  const key = await generateAdminKey();
  const other = await generateAdminKey();

  it('khoá công khai suy ra từ khoá bí mật; chuỗi lạ thì null', async () => {
    expect(await publicKeyOf(key.secret)).toBe(key.publicKey);
    expect(await publicKeyOf(` ${key.secret}\n`)).toBe(key.publicKey);
    expect(await publicKeyOf('abc')).toBeNull();
  });

  it('ký rồi đọc lại đủ các trường, kể cả ghi chú tiếng Việt', async () => {
    const { token, id } = await signInvite(key.secret, {
      expires: '2027-03-26',
      note: 'chị Lan',
      noActivation: false,
    });
    expect(id).toMatch(/^[0-9a-f]{12}$/);
    expect(looksLikeToken(token)).toBe(true);
    expect(token.length).toBeLessThan(130);
    const v = await verifyInvite(token, key.publicKey);
    expect(v).toMatchObject({
      ok: true,
      claims: { id, expires: '2027-03-26', note: 'chị Lan', noActivation: false },
    });
  });

  it('vĩnh viễn và cờ không cần kích hoạt', async () => {
    const { token } = await signInvite(key.secret, { expires: null, note: '', noActivation: true });
    const v = await verifyInvite(token, key.publicKey);
    expect(v.ok && v.claims).toMatchObject({ expires: null, note: '', noActivation: true });
  });

  it('chữ ký giả, mã bị sửa, khoá khác: bị từ chối', async () => {
    const { token } = await signInvite(key.secret, {
      expires: null,
      note: 'A',
      noActivation: false,
    });
    expect(await verifyInvite(token, other.publicKey)).toEqual({
      ok: false,
      problem: 'bad-signature',
    });
    // Sửa hạn dùng (byte 8–9) hoặc ghi chú: chữ ký không còn khớp.
    const b = fromB64u(token)!;
    for (const i of [1, 5, 9, 11, b.length - 1]) {
      const c = b.slice();
      c[i] = c[i]! ^ 1;
      expect((await verifyInvite(b64u(c), key.publicKey)).ok).toBe(false);
    }
    // Ký bằng khoá giả rồi đưa vào web có khoá thật.
    const fake = await signInvite(other.secret, { expires: null, note: 'A', noActivation: false });
    expect((await verifyInvite(fake.token, key.publicKey)).ok).toBe(false);
    expect(await verifyInvite(token.slice(0, -3), key.publicKey)).toEqual({
      ok: false,
      problem: 'malformed',
    });
  });

  it('ghi chú tối đa 40 byte', async () => {
    await expect(
      signInvite(key.secret, { expires: null, note: 'ữ'.repeat(14), noActivation: false }),
    ).rejects.toThrow('note-too-long');
  });

  it('máy chủ kiểm tra được chữ ký mà không cần ghi chú', async () => {
    const { token, id } = await signInvite(key.secret, {
      expires: '2027-01-01',
      note: 'anh Minh',
      noActivation: false,
    });
    const v = await verifyInvite(token, key.publicKey);
    if (!v.ok) throw new Error('verify');
    expect(JSON.stringify(v.fields)).not.toContain('Minh');
    expect(await verifyFields(v.fields, key.publicKey)).toMatchObject({
      id,
      expires: '2027-01-01',
    });
    expect(await verifyFields({ ...v.fields, nh: v.fields.sig.slice(0, 43) }, key.publicKey)).toBe(
      null,
    );
  });

  it('lệnh quản lý ký số; sửa lệnh hay khoá khác thì sai', async () => {
    const cmd = { op: 'revoke' as const, ids: ['0123456789ab'], ts: 1_800_000_000_000 };
    const sig = await signCommand(key.secret, cmd);
    expect(await verifyCommand(cmd, sig, key.publicKey)).toBe(true);
    expect(await verifyCommand({ ...cmd, op: 'unbind' }, sig, key.publicKey)).toBe(false);
    expect(await verifyCommand({ ...cmd, ts: cmd.ts + 1 }, sig, key.publicKey)).toBe(false);
    expect(await verifyCommand(cmd, sig, other.publicKey)).toBe(false);
  });
});

describe('lấy mã từ chữ dán vào', () => {
  it('link, link bị ngắt dòng, mã trần', () => {
    const t = 'A'.repeat(110);
    expect(extractToken(`https://x.github.io/hoc/#/invite/${t}`)).toBe(t);
    expect(
      extractToken(`Mời bạn: https://x.github.io/hoc/#/invite/${t.slice(0, 50)}\n${t.slice(50)}`),
    ).toBe(t);
    expect(extractToken(`  ${t} `)).toBe(t);
    expect(looksLikeToken('NGA-TEST-CQDE')).toBe(false);
  });
});

describe('file khoá quản lý', async () => {
  const key = await generateAdminKey();
  const code = {
    id: '0123456789ab',
    note: 'chị Lan',
    created: '2026-12-26',
    expires: '2027-03-26',
    noActivation: false,
    token: 'x',
  };
  it('xuất rồi nhập lại', () => {
    const f = JSON.parse(JSON.stringify(exportFile(key, [code])));
    expect(parseAdminFile(f)).toMatchObject({ key, codes: [code] });
    expect(parseAdminFile({ kind: 'khac' })).toBeNull();
  });
  it('gộp danh sách không mất mã', () => {
    const b = { ...code, id: 'ba9876543210', created: '2026-12-27' };
    const merged = mergeCodes([code], [b, { ...code, note: 'Lan' }]);
    expect(merged.map((c) => [c.id, c.note])).toEqual([
      ['ba9876543210', 'chị Lan'],
      ['0123456789ab', 'Lan'],
    ]);
  });
});
