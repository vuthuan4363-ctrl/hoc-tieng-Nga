/**
 * Áp dụng file duyệt xuất từ trang #/admin/review vào dữ liệu nội dung:
 *   npm run apply:review -- review-2026-01-01.json
 * - "approved": đặt reviewed = true, reviewer = tên người duyệt, ghi chú (nếu có) vào reviewNote.
 * - "needs-fix": giữ reviewed = false, ghi reviewer và reviewNote để người soạn sửa.
 * Sau đó chạy `npm run validate:content` và commit các file thay đổi.
 */
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

interface Decision {
  id: string;
  file: string;
  path: string;
  status: 'approved' | 'needs-fix';
  reviewer: string;
  note: string;
}

const root = resolve(import.meta.dirname, '..');
const input = process.argv[2];
if (!input) {
  console.error('Cách dùng: npm run apply:review -- <file-duyệt.json>');
  process.exit(2);
}
const payload = JSON.parse(readFileSync(resolve(process.cwd(), input), 'utf8')) as {
  format?: string;
  decisions?: Decision[];
};
if (payload.format !== 'hoc-tieng-nga-review' || !Array.isArray(payload.decisions)) {
  console.error('File không đúng định dạng xuất từ trang #/admin/review.');
  process.exit(2);
}

/** Đi theo đường dẫn kiểu "vocab[3]" hoặc "listening.exercises[1]". Rỗng = gốc file. */
function locate(obj: unknown, path: string): Record<string, unknown> | null {
  let cur: unknown = obj;
  if (path) {
    for (const part of path.split('.')) {
      const m = /^([\w$]+)(?:\[(\d+)\])?$/.exec(part);
      if (!m) return null;
      cur = (cur as Record<string, unknown> | undefined)?.[m[1]!];
      if (m[2] !== undefined) cur = (cur as unknown[] | undefined)?.[Number(m[2])];
    }
  }
  return cur && typeof cur === 'object' && !Array.isArray(cur)
    ? (cur as Record<string, unknown>)
    : null;
}

const files = new Map<string, unknown>();
let applied = 0;
for (const d of payload.decisions) {
  if (!d.file.startsWith('content/') || d.file.includes('..')) {
    console.error(`Bỏ qua ${d.id}: đường dẫn file không hợp lệ (${d.file}).`);
    continue;
  }
  if (!files.has(d.file))
    files.set(d.file, JSON.parse(readFileSync(resolve(root, d.file), 'utf8')));
  const node = locate(files.get(d.file), d.path);
  if (!node || ('id' in node && d.path && node.id !== d.id.split('.').pop() && node.id !== d.id)) {
    console.error(
      `Bỏ qua ${d.id}: không tìm thấy ở ${d.file} › ${d.path} (nội dung có thể đã đổi).`,
    );
    continue;
  }
  node.reviewed = d.status === 'approved';
  node.reviewer = d.reviewer || null;
  if (d.note.trim()) node.reviewNote = d.note.trim();
  else delete node.reviewNote;
  applied++;
}
for (const [f, data] of files) writeFileSync(resolve(root, f), JSON.stringify(data));
// Giữ đúng định dạng Prettier của kho mã để diff chỉ còn các trường duyệt.
if (files.size)
  spawnSync('npx', ['prettier', '--write', ...files.keys()], { cwd: root, stdio: 'inherit' });
console.log(
  `Đã áp dụng ${applied}/${payload.decisions.length} quyết định duyệt vào ${files.size} file.`,
);
