/** Gắn dấu câu dính liền vào từ tiếng Nga bên cạnh, để không bị ngắt dòng một mình. */
export interface Glued {
  /** Phần chữ còn lại của token không phải tiếng Nga. */
  text: string;
  /** Với từ tiếng Nga: dấu câu dính liền phía trước / phía sau. */
  before: string;
  after: string;
}

/** Tách dấu câu dính liền (không có khoảng trắng) khỏi các đoạn chữ thường, gán cho từ tiếng Nga bên cạnh. */
export function glue(tokens: { text: string; ru: boolean }[]): Glued[] {
  const out: Glued[] = tokens.map((t) => ({ text: t.text, before: '', after: '' }));
  tokens.forEach((t, i) => {
    if (t.ru) return;
    const cur = out[i]!;
    if (tokens[i - 1]?.ru) {
      const m = /^\S+/u.exec(cur.text);
      if (m) {
        out[i - 1]!.after = m[0];
        cur.text = cur.text.slice(m[0].length);
      }
    }
    if (tokens[i + 1]?.ru && cur.text) {
      const m = /\S+$/u.exec(cur.text);
      if (m) {
        out[i + 1]!.before = m[0];
        cur.text = cur.text.slice(0, -m[0].length);
      }
    }
  });
  return out;
}
