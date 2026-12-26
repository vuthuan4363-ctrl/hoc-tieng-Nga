/**
 * Quản lý mã mời (hướng dẫn cho người không biết code: docs/ADMIN.md).
 *
 *   npm run invite:new -- --note "Lớp tối thứ 3" [--expires 2027-06-30] [--count 5]
 *   npm run invite:list
 *   npm run invite:revoke -- NGA-7K3P-Q9WX   (hoặc 4 ký tự cuối: Q9WX, hoặc mã nhận dạng: i3f9a2)
 *
 * - `public/config/invites.json` (được commit): chỉ có bản băm PBKDF2-HMAC-SHA-256 có muối của mã, ngày tạo,
 *   ngày hết hạn, ngày thu hồi. Không có mã dạng chữ, không có ghi chú.
 * - `.invites.local.json` (đã .gitignore): mã dạng chữ và ghi chú, chỉ nằm trên máy chạy lệnh. Mất file này thì
 *   vẫn thu hồi được bằng mã đầy đủ hoặc mã nhận dạng.
 * Mã mới hay mã bị thu hồi chỉ có hiệu lực sau khi commit file và web được triển khai lại.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  entryStatus,
  formatCode,
  hashCode,
  isInviteFile,
  normalizeCode,
  randomBytes,
  randomCodeBody,
  toHex,
  type InviteEntry,
  type InviteFile,
} from '../src/lib/access/invite';
import { parseSiteConfig } from '../src/lib/siteConfig';

const root = resolve(import.meta.dirname, '..');
const FILE = resolve(process.env.INVITES_FILE ?? resolve(root, 'public/config/invites.json'));
const LOCAL = resolve(process.env.INVITES_LOCAL ?? resolve(root, '.invites.local.json'));
const SITE = resolve(root, 'public/config/site.json');
const ITERATIONS = 100_000;

interface LocalNote {
  code: string;
  note: string;
  created: string;
  expires?: string;
}

const today = () => new Date().toISOString().slice(0, 10);

function loadFile(): InviteFile {
  if (!existsSync(FILE))
    return {
      version: 1,
      algorithm: 'PBKDF2-SHA256',
      iterations: ITERATIONS,
      salt: toHex(randomBytes(16)),
      codes: [],
    };
  const j: unknown = JSON.parse(readFileSync(FILE, 'utf8'));
  if (!isInviteFile(j)) throw new Error(`${FILE}: sai cấu trúc`);
  return j;
}

function loadLocal(): Record<string, LocalNote> {
  return existsSync(LOCAL)
    ? (JSON.parse(readFileSync(LOCAL, 'utf8')) as Record<string, LocalNote>)
    : {};
}

const save = (path: string, data: unknown) =>
  writeFileSync(path, JSON.stringify(data, null, 2) + '\n');

function siteUrls(): string[] {
  try {
    return parseSiteConfig(JSON.parse(readFileSync(SITE, 'utf8'))).siteUrls;
  } catch {
    return [];
  }
}

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

function fail(msg: string): never {
  console.error(`Lỗi: ${msg}`);
  process.exit(1);
}

const STATUS_VI = {
  ok: 'còn hiệu lực',
  expired: 'hết hạn',
  revoked: 'đã thu hồi',
  unknown: '?',
  moved: 'đã chuyển máy',
};

async function cmdNew() {
  const note = arg('note') ?? '';
  const expires = arg('expires');
  const count = Number(arg('count') ?? 1);
  if (!Number.isInteger(count) || count < 1 || count > 100) fail('--count phải từ 1 đến 100');
  if (expires) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(expires) || Number.isNaN(Date.parse(expires)))
      fail('--expires phải có dạng NĂM-THÁNG-NGÀY, ví dụ 2027-06-30');
    if (expires < today()) fail('--expires đã qua');
  }
  const file = loadFile();
  const local = loadLocal();
  const urls = siteUrls();
  const made: string[] = [];
  for (let n = 0; n < count; n++) {
    let body: string;
    let hash: string;
    do {
      body = randomCodeBody();
      hash = await hashCode(body, file.salt, file.iterations);
    } while (file.codes.some((c) => c.hash === hash));
    let id: string;
    do id = 'i' + toHex(randomBytes(3));
    while (file.codes.some((c) => c.id === id));
    const entry: InviteEntry = { id, hash, created: today(), ...(expires ? { expires } : {}) };
    file.codes.push(entry);
    const code = formatCode(body);
    local[id] = { code, note, created: entry.created, ...(expires ? { expires } : {}) };
    made.push(code);
  }
  save(FILE, file);
  save(LOCAL, local);
  console.log(
    `Đã tạo ${count} mã mời${note ? ` (${note})` : ''}${expires ? `, hết hạn sau ${expires}` : ''}:\n`,
  );
  for (const code of made) {
    console.log(`  ${code}`);
    for (const u of urls) console.log(`    ${u.replace(/\/?$/, '/')}#/invite/${code}`);
  }
  console.log(
    `\nMã có hiệu lực sau khi commit ${rel(FILE)} và web được triển khai lại.` +
      (urls.length
        ? ''
        : '\n(Chưa có siteUrls trong public/config/site.json nên chưa in được link mời.)'),
  );
}

const rel = (p: string) => p.replace(root + '/', '');

function cmdList() {
  const file = loadFile();
  const local = loadLocal();
  if (!file.codes.length) return console.log('Chưa có mã mời nào.');
  const rows = file.codes.map((c) => {
    const l = local[c.id];
    return {
      'Mã nhận dạng': c.id,
      'Mã (4 ký tự cuối)': l ? `…${l.code.slice(-4)}` : '(không có trên máy này)',
      'Ngày tạo': c.created,
      'Hết hạn': c.expires ?? '—',
      'Trạng thái': STATUS_VI[entryStatus(c)] + (c.revoked ? ` (${c.revoked})` : ''),
      'Ghi chú': l?.note ?? '',
    };
  });
  console.table(rows);
  const ok = file.codes.filter((c) => entryStatus(c) === 'ok').length;
  console.log(`${ok}/${file.codes.length} mã còn hiệu lực.`);
}

async function cmdRevoke() {
  const q = process.argv[3];
  if (!q) fail('cần mã cần thu hồi: npm run invite:revoke -- NGA-XXXX-XXXX (hoặc 4 ký tự cuối)');
  const file = loadFile();
  const local = loadLocal();
  let found: InviteEntry[] = [];
  const body = normalizeCode(q);
  if (body) {
    const h = await hashCode(body, file.salt, file.iterations);
    found = file.codes.filter((c) => c.hash === h);
  } else if (/^i[0-9a-f]{6}$/i.test(q)) {
    found = file.codes.filter((c) => c.id === q.toLowerCase());
  } else if (/^[A-Za-z0-9]{4}$/.test(q)) {
    const tail = q.toUpperCase();
    found = file.codes.filter((c) => local[c.id]?.code.endsWith(tail));
    if (!found.length && !Object.keys(local).length)
      fail(
        'máy này không có file ghi chú .invites.local.json: hãy dùng mã đầy đủ hoặc mã nhận dạng',
      );
  }
  if (!found.length) fail(`không tìm thấy mã «${q}»`);
  if (found.length > 1)
    fail(
      `có ${found.length} mã cùng 4 ký tự cuối (${found.map((f) => f.id).join(', ')}): dùng mã đầy đủ hoặc mã nhận dạng`,
    );
  const e = found[0]!;
  if (e.revoked) return console.log(`Mã ${e.id} đã bị thu hồi từ ${e.revoked}.`);
  e.revoked = today();
  save(FILE, file);
  const l = local[e.id];
  console.log(
    `Đã thu hồi ${l ? l.code : e.id}${l?.note ? ` (${l.note})` : ''}.\n` +
      `Có hiệu lực sau khi commit ${rel(FILE)} và web được triển khai lại: trình duyệt đang dùng mã này ` +
      'sẽ phải nhập mã mới (tiến độ học vẫn giữ nguyên).',
  );
}

const cmd = process.argv[2];
if (cmd === 'new') await cmdNew();
else if (cmd === 'list') cmdList();
else if (cmd === 'revoke') await cmdRevoke();
else fail('lệnh: new | list | revoke');
