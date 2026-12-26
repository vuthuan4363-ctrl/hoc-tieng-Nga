import { describe, expect, it } from 'vitest';
import {
  CODE_ALPHABET,
  entryStatus,
  expiresAt,
  formatCode,
  hashCode,
  isInviteFile,
  lockoutMs,
  matchCode,
  nextTries,
  normalizeCode,
  randomCodeBody,
  type InviteFile,
} from '../../src/lib/access/invite';
import raw from '../../public/config/invites.json?raw';

const SALT = '00112233445566778899aabbccddeeff';

async function fileWith(bodies: string[], extra: Partial<InviteFile['codes'][0]>[] = []) {
  const f: InviteFile = {
    version: 1,
    algorithm: 'PBKDF2-SHA256',
    iterations: 1000,
    salt: SALT,
    codes: [],
  };
  for (const [i, b] of bodies.entries())
    f.codes.push({
      id: `i00000${i}`,
      hash: await hashCode(b, SALT, 1000),
      created: '2026-12-26',
      ...extra[i],
    });
  return f;
}

describe('mã mời: chuẩn hoá', () => {
  it('chấp nhận có/không tiền tố, gạch nối, khoảng trắng, chữ thường', () => {
    for (const s of [
      'NGA-7K3P-Q9WX',
      'nga 7k3p q9wx',
      '7K3PQ9WX',
      ' nga-7k3p-q9wx ',
      'NGA7K3PQ9WX',
    ])
      expect(normalizeCode(s)).toBe('7K3PQ9WX');
  });
  it('đổi chữ Kirin trông giống Latin (bàn phím Nga)', () => {
    expect(normalizeCode('НГА-7К3Р-Q9WХ'.replace('НГА', 'NGA'))).toBe('7K3PQ9WX');
  });
  it('từ chối độ dài sai và ký tự dễ nhầm (0, O, 1, I, L)', () => {
    expect(normalizeCode('NGA-7K3P-Q9W')).toBe('');
    expect(normalizeCode('NGA-7K3P-Q9W0')).toBe('');
    expect(normalizeCode('NGA-7K3P-Q9WO')).toBe('');
    expect(normalizeCode('NGA-7K3P-Q9W1')).toBe('');
  });
  it('mã sinh ra luôn hợp lệ và in đúng dạng', () => {
    for (let i = 0; i < 50; i++) {
      const b = randomCodeBody();
      expect(b).toHaveLength(8);
      expect([...b].every((c) => CODE_ALPHABET.includes(c))).toBe(true);
      expect(normalizeCode(formatCode(b))).toBe(b);
    }
    expect(formatCode('7K3PQ9WX')).toBe('NGA-7K3P-Q9WX');
  });
});

describe('mã mời: băm và đối chiếu', () => {
  it('băm ổn định, khác muối thì khác', async () => {
    const a = await hashCode('7K3PQ9WX', SALT, 1000);
    expect(a).toMatch(/^[0-9a-f]{64}$/);
    expect(await hashCode('7K3PQ9WX', SALT, 1000)).toBe(a);
    expect(await hashCode('7K3PQ9WX', 'ff' + SALT.slice(2), 1000)).not.toBe(a);
  });

  it('đúng / sai / hết hạn / thu hồi', async () => {
    const f = await fileWith(
      ['7K3PQ9WX', 'ABCDEFGH', 'HJKMNPQR'],
      [{}, { expires: '2020-01-31' }, { revoked: '2026-12-01' }],
    );
    expect((await matchCode('nga-7k3p-q9wx', f)).status).toBe('ok');
    expect((await matchCode('NGA-ABCD-EFGH', f)).status).toBe('expired');
    expect((await matchCode('NGA-HJKM-NPQR', f)).status).toBe('revoked');
    expect((await matchCode('NGA-2345-6789', f)).status).toBe('unknown');
    expect((await matchCode('xin chào', f)).status).toBe('invalid');
  });

  it('hết hạn vào cuối ngày theo giờ Việt Nam', () => {
    const e = { id: 'x', hash: '', created: '2026-01-01', expires: '2027-06-30' };
    expect(entryStatus(e, Date.parse('2027-06-30T23:00:00+07:00'))).toBe('ok');
    expect(entryStatus(e, Date.parse('2027-07-01T00:00:01+07:00'))).toBe('expired');
    expect(expiresAt('2027-06-30')).toBe(Date.parse('2027-06-30T16:59:59Z'));
    expect(entryStatus(undefined)).toBe('unknown');
  });
});

describe('mã mời: giới hạn số lần thử', () => {
  it('5 lần đầu không chờ, sau đó 30 giây và gấp đôi, tối đa 15 phút', () => {
    expect(lockoutMs(4)).toBe(0);
    expect(lockoutMs(5)).toBe(30_000);
    expect(lockoutMs(6)).toBe(60_000);
    expect(lockoutMs(30)).toBe(15 * 60_000);
    let t = nextTries(null, 0);
    for (let i = 0; i < 4; i++) t = nextTries(t, 0);
    expect(t).toEqual({ fails: 5, until: 30_000 });
  });
});

describe('file mã mời trong repo', () => {
  it('đúng cấu trúc, chỉ có bản băm (không có mã dạng chữ, không có ghi chú)', () => {
    const j: unknown = JSON.parse(raw);
    expect(isInviteFile(j)).toBe(true);
    expect(raw).not.toMatch(/NGA-[0-9A-Z]{4}-[0-9A-Z]{4}/);
    expect(raw).not.toMatch(/"note"|"code"/);
    expect((j as InviteFile).iterations).toBeGreaterThanOrEqual(100_000);
  });
  it('từ chối file có trường lạ', async () => {
    const f = await fileWith(['7K3PQ9WX']);
    expect(isInviteFile(f)).toBe(true);
    expect(isInviteFile({ ...f, codes: [{ ...f.codes[0], note: 'Lan' }] })).toBe(false);
  });
});
