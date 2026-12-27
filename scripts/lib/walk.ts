/** Tiện ích duyệt dữ liệu nội dung, không phụ thuộc Node (dùng được cả trong unit test). */

/** Duyệt mọi chuỗi trong một đối tượng, kèm đường dẫn JSON. */
export function walkStrings(
  v: unknown,
  cb: (s: string, path: string, key: string) => void,
  path = '',
  key = '',
): void {
  if (typeof v === 'string') cb(v, path, key);
  else if (Array.isArray(v)) v.forEach((x, i) => walkStrings(x, cb, `${path}[${i}]`, key));
  else if (v && typeof v === 'object')
    for (const [k, x] of Object.entries(v)) walkStrings(x, cb, path ? `${path}.${k}` : k, k);
}

/** Các khoá chứa chuỗi KHÔNG phải văn bản hiển thị (bỏ qua khi kiểm tra tiếng Nga). */
export const NON_TEXT_KEYS = new Set([
  '$schema',
  'id',
  'ipa',
  'speaker',
  'voice',
  'grammarPoint',
  'reviewer',
  'type',
  'skill',
  'level',
  'pos',
  'gender',
  'aspect',
  'aspectPair',
  'answer',
  // Trò «Động từ chuyển động»: giá trị liệt kê và id mục từ, không phải chữ hiển thị.
  'route',
  'mode',
  'verb',
  // Trò «Hội thoại nhập vai»: mức đánh giá và id lượt.
  'verdict',
  'start',
  'next',
]);
