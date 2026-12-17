/**
 * npm run build:fonts
 * Chép font tự host từ các gói @fontsource (SIL OFL 1.1) vào public/fonts và sinh src/styles/fonts.css.
 * Chỉ lấy các subset latin, latin-ext, cyrillic, vietnamese, định dạng woff2 (DESIGN.md mục 2.2).
 *
 * - Unbounded 600/700 (tiêu đề) — bản tĩnh.
 * - Manrope 200–800 (nội dung) — bản biến thiên (variable): một file mỗi subset thay cho năm file tĩnh.
 * - Noto Sans 100–900 (bản biến thiên) — chữ Kirin trong nội dung và ký hiệu IPA.
 *
 * Vì sao chữ Kirin không dùng Manrope: Manrope (kể cả bản đầy đủ trên google/fonts) KHÔNG có dấu
 * trọng âm tổ hợp U+0301 và không có điểm neo dấu trên nguyên âm Kirin, nên «моя́» bị vẽ dấu lệch
 * sang bên. Bỏ subset cyrillic của Manrope để chữ Kirin rơi xuống Noto Sans — font có U+0301 và
 * neo dấu cho mọi nguyên âm Kirin, nên nguyên âm và dấu trọng âm luôn nằm trong cùng một file.
 * Unbounded (tiêu đề) có sẵn U+0301 và neo dấu nên giữ subset cyrillic.
 * Kết quả được commit; không cần chạy lúc build thường.
 */
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const OUT = join(root, 'public', 'fonts');
const SUBSETS = ['latin-ext', 'latin', 'vietnamese', 'cyrillic'] as const;

interface Face {
  family: string;
  pkg: string;
  /** Tên file theo subset. */
  file: (subset: string) => string;
  weight: string;
}

const FACES: Face[] = [
  ...['600', '700'].map((w) => ({
    family: 'Unbounded',
    pkg: '@fontsource/unbounded',
    file: (s: string) => `unbounded-${s}-${w}-normal.woff2`,
    weight: w,
  })),
  {
    family: 'Manrope',
    pkg: '@fontsource-variable/manrope',
    file: (s: string) => `manrope-${s}-wght-normal.woff2`,
    weight: '200 800',
  },
  {
    family: 'Noto Sans',
    pkg: '@fontsource-variable/noto-sans',
    file: (s: string) => `noto-sans-${s}-wght-normal.woff2`,
    weight: '100 900',
  },
];

/** Lấy unicode-range của một subset từ CSS của gói. */
function rangeOf(pkg: string, file: string): string {
  const dir = join(root, 'node_modules', pkg);
  for (const css of readdirSync(dir).filter((f) => f.endsWith('.css'))) {
    const text = readFileSync(join(dir, css), 'utf8');
    const i = text.indexOf(`files/${file}`);
    if (i < 0) continue;
    const m = /unicode-range:\s*([^;]+);/.exec(text.slice(i));
    if (m) return m[1]!.replace(/,/g, ', ');
  }
  throw new Error(`Không tìm thấy unicode-range cho ${file}`);
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
let css = `/* Sinh tự động bởi scripts/copy-fonts.ts — đừng sửa tay. Font: SIL OFL 1.1 (xem CREDITS.md). */\n`;
for (const f of FACES)
  for (const s of SUBSETS) {
    // Noto Sans chỉ dùng cho IPA (latin-ext) và chữ Kirin; Manrope bỏ subset cyrillic (xem đầu file).
    if (f.family === 'Noto Sans' && (s === 'vietnamese' || s === 'latin')) continue;
    if (f.family === 'Manrope' && s === 'cyrillic') continue;
    const name = f.file(s);
    copyFileSync(join(root, 'node_modules', f.pkg, 'files', name), join(OUT, name));
    css += `@font-face {
  font-family: '${f.family}';
  font-style: normal;
  font-display: swap;
  font-weight: ${f.weight};
  src: url('/fonts/${name}') format('woff2');
  unicode-range: ${rangeOf(f.pkg, name)};
}
`;
  }
// OFL yêu cầu giữ thông báo bản quyền của từng font: ghép dòng bản quyền của cả ba font rồi đến nội dung giấy phép.
const licenses = [...new Set(FACES.map((f) => f.pkg))].map((pkg) =>
  readFileSync(join(root, 'node_modules', pkg, 'LICENSE'), 'utf8'),
);
const copyrights = [
  ...new Set(licenses.map((l) => l.split('\n')[0]!.split(' NotoSans')[0]!.trim())),
];
const body = licenses[0]!.slice(licenses[0]!.indexOf('This Font Software'));
writeFileSync(join(OUT, 'OFL.txt'), `${copyrights.join('\n')}\n\n${body}`);
writeFileSync(join(root, 'src', 'styles', 'fonts.css'), css);
console.log(`public/fonts: ${readdirSync(OUT).length} file`);
