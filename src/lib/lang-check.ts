/**
 * Phát hiện chuỗi tiếng Anh lọt ra giao diện tiếng Việt (dùng trong validate:content và test e2e,
 * không dùng trong app).
 *
 * Một từ bị coi là tiếng Anh khi đồng thời:
 * - là từ tiếng Anh thông dụng (danh sách SCOWL do nơi gọi truyền vào, ví dụ «alphabet», «city»);
 * - không ghép được thành âm tiết tiếng Việt khi bỏ dấu (phụ âm đầu · cụm nguyên âm · phụ âm cuối),
 *   nên «con», «ban», «tin», «an» không bị bắt nhầm;
 * - không có trong danh sách cho phép (từ mượn dùng bình thường trong tiếng Việt, tên riêng, thuật ngữ).
 * Chuyển tự Latin của từ Nga (kuda, privet…) không phải từ tiếng Anh nên không bị bắt.
 * Ngoài ra luôn báo các chuỗi lỗi lập trình: undefined, null, NaN, [object Object].
 */

const ONSET = '(?:ngh|ng|nh|ch|gh|gi|kh|ph|qu|th|tr|[bcdghklmnprstvx])?';
const NUCLEUS = '[aeiouy]{1,3}';
const CODA = '(?:ch|ng|nh|[cmnpt])?';
const SYLLABLE = new RegExp(`^${ONSET}${NUCLEUS}${CODA}$`);

/** Từ gốc tiếng Anh nhưng dùng bình thường trong tiếng Việt, hoặc tên riêng / thuật ngữ của app. */
// prettier-ignore
export const LATIN_ALLOW = new Set([
  // Từ mượn thông dụng trong tiếng Việt.
  'pizza', 'piano', 'internet', 'salad', 'video', 'radio', 'taxi', 'metro', 'menu', 'email',
  'online', 'offline', 'website', 'web', 'app', 'podcast', 'shadowing', 'laptop', 'wifi', 'ok',
  'sandwich', 'jazz', 'rock', 'pop', 'tennis', 'golf', 'hockey', 'ballet', 'karaoke', 'camera',
  'smartphone', 'blog', 'chat', 'sport', 'show', 'stop', 'test', 'mail', 'zoom', 'file', 'logic',
  'yoga',
  // Thuật ngữ của app.
  'unit', 'admin', 'font', 'level', 'audio', 'micro',
  // Nguồn, thư viện, giấy phép (trang Giới thiệu).
  'silero', 'piper', 'montserrat', 'manrope', 'noto', 'sans', 'lucide', 'github', 'pages', 'yandex',
  'cloud', 'storage', 'object', 'creative', 'commons', 'license', 'open', 'google', 'fonts',
  'apache', 'playwright', 'lighthouse', 'workbox', 'core', 'free', 'software', 'wiktionary',
  'tatoeba', 'whisper', 'praat', 'parselmouth', 'openrussian', 'lingua', 'libre', 'wikimedia',
  // Tên người, địa danh, tên chữ cái Hy Lạp, chuyển tự Latin của câu Nga (в парк → «vơ park»).
  'maxim', 'maria', 'marina', 'saint', 'petersburg', 'london', 'gardens', 'sigma', 'park',
  // Tên trình duyệt, hệ điều hành; từ mượn kỹ thuật.
  'safari', 'chrome', 'firefox', 'android', 'iphone', 'cookie', 'tab',
]);

const CODE_LEAK = /\b(undefined|null|NaN)\b|\[object Object\]/g;

function ascii(word: string): string {
  return word
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase();
}

const VI_MARK = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;

export function isVietnameseSyllable(word: string): boolean {
  return SYLLABLE.test(ascii(word));
}

/** Một từ Latin có phải tiếng Anh không, theo danh sách từ tiếng Anh `english`. */
export function isEnglishWord(word: string, english: ReadonlySet<string>): boolean {
  if (!/^\p{Script=Latin}+$/u.test(word)) return false;
  if (VI_MARK.test(word)) return false;
  const w = word.toLowerCase();
  if (w.length <= 2) return false;
  if (LATIN_ALLOW.has(w)) return false;
  if (isVietnameseSyllable(w)) return false;
  return english.has(w);
}

/** Các từ tiếng Anh và chuỗi lỗi lập trình trong một đoạn văn bản tiếng Việt. */
export function englishIn(text: string, english: ReadonlySet<string>): string[] {
  const out = new Set<string>();
  for (const m of text.matchAll(CODE_LEAK)) out.add(m[0]);
  const cleaned = text
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/\S+\.(json|md|mp3|ics|svg|png|ts|tsx|css|html|ogg|woff2)\b/g, ' ')
    .replace(/#\/\S*/g, ' ')
    // Tên miền, đường dẫn, tên gói (github.com/snakers4/silero-models, qrcode-generator, lucide-preact).
    .replace(/\S*[\p{L}\d][./][\p{L}\d]\S*/gu, ' ')
    .replace(/\b[a-z\d]+(?:-[a-z\d]+)+\b/g, ' ')
    // Từ tiếng Anh được trích làm ví dụ so sánh: «như "l" trong tiếng Anh «ball»», «từ tiếng Anh cats».
    .replace(/tiếng Anh\s*(«[^»]*»|[\p{L}]+)/gu, ' ')
    // Phiên âm IPA trong ngoặc vuông: [most], [ˈmama].
    .replace(/\[[^\]]*\]/g, ' ');
  for (const m of cleaned.matchAll(/\p{L}+/gu)) if (isEnglishWord(m[0], english)) out.add(m[0]);
  return [...out];
}
