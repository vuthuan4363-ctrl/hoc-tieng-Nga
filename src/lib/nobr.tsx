import type { JSX } from 'preact';

/** Bọc các từ có gạch nối (по-ру́сски) trong span không ngắt dòng; dùng cho tiêu đề không bấm tra từ. */
export function noBreakHyphens(text: string): (string | JSX.Element)[] {
  return text.split(/(\S+-\S+)/).map((part, i) =>
    i % 2 ? (
      <span key={i} class="nobr">
        {part}
      </span>
    ) : (
      part
    ),
  );
}
