/**
 * Hiển thị văn bản có từ tiếng Nga: mỗi từ là một nút bấm để mở thẻ tra nhanh.
 * Bàn phím: cả đoạn là MỘT điểm dừng Tab; mũi tên trái/phải di chuyển giữa các từ,
 * Enter/Space mở thẻ tra (mẫu "roving tabindex").
 */
import type { JSX } from 'preact';
import { useMemo, useRef } from 'preact/hooks';
import { bindShort, glue } from '../lib/glue';
import { tokenize } from '../lib/russian';
import { openLookup } from './lookup';
import s from './RuText.module.css';

interface Props {
  text: string;
  /** Thẻ bao ngoài; mặc định span. */
  as?: 'span' | 'p' | 'div' | 'li' | 'td' | 'th';
  class?: string;
  /** Tắt tra từ (ví dụ trong đáp án đang ẩn). */
  plain?: boolean;
  lang?: string;
}

export function RuText({ text, as = 'span', class: c, plain, lang }: Props) {
  const tokens = useMemo(() => tokenize(text), [text]);
  const ref = useRef<HTMLElement>(null);
  const hasRu = tokens.some((t) => t.ru);
  const Tag = as as unknown as (p: JSX.HTMLAttributes<HTMLElement>) => JSX.Element;

  if (plain || !hasRu)
    return (
      <Tag class={c} lang={lang}>
        {text}
      </Tag>
    );

  const onKeyDown = (e: KeyboardEvent) => {
    const target = e.target as HTMLElement;
    if (!target.classList.contains(s.word!)) return;
    const words = [...(ref.current?.querySelectorAll<HTMLButtonElement>(`.${s.word}`) ?? [])];
    const i = words.indexOf(target as HTMLButtonElement);
    let j = -1;
    if (e.key === 'ArrowRight') j = Math.min(words.length - 1, i + 1);
    else if (e.key === 'ArrowLeft') j = Math.max(0, i - 1);
    else if (e.key === 'Home') j = 0;
    else if (e.key === 'End') j = words.length - 1;
    if (j >= 0 && j !== i) {
      e.preventDefault();
      words.forEach((w, k) => (w.tabIndex = k === j ? 0 : -1));
      words[j]!.focus();
    }
  };

  // Dấu câu dính liền với từ (« ( trước, . , ) » sau) được gói cùng nút trong một khối
  // không ngắt dòng, để dấu chấm hay ngoặc không rơi một mình xuống dòng dưới.
  const glued = glue(tokens);
  let first = true;
  const piece = (i: number) => {
    const tok = tokens[i]!;
    const g = glued[i]!;
    if (!tok.ru) return g.text;
    const tabIndex = first ? 0 : -1;
    first = false;
    const btn = (
      <button
        key={i}
        type="button"
        class={tok.text.includes('-') ? `${s.word} nobr` : s.word}
        lang="ru"
        tabIndex={tabIndex}
        aria-haspopup="dialog"
        aria-label={`Tra từ ${tok.text}`}
        onClick={(e) => openLookup(tok.text, e.currentTarget as HTMLElement)}
      >
        {tok.text}
      </button>
    );
    if (!g.before && !g.after) return btn;
    return (
      <span key={i} class="nobr">
        {g.before}
        {btn}
        {g.after}
      </span>
    );
  };
  // Từ ngắn (в, на, из, не…) không đứng một mình ở cuối dòng: gói cùng từ sau nó.
  return (
    <Tag class={c} ref={ref as never} onKeyDown={onKeyDown as never} lang={lang}>
      {bindShort(tokens).map(([a, b]) => {
        if (a === b) return piece(a);
        const parts = [];
        for (let k = a; k <= b; k++) parts.push(piece(k));
        return (
          <span key={`g${a}`} class="nobr">
            {parts}
          </span>
        );
      })}
    </Tag>
  );
}
