/**
 * Bàn phím chữ Nga ảo (bố cục ЙЦУКЕН như bàn phím tiếng Nga trên điện thoại). Các phím là nút thật, có
 * nhãn; không lấy focus khỏi ô nhập. Esc đóng bàn phím.
 */
import { useState } from 'preact/hooks';
import { cls } from './ui';
import s from './RuInput.module.css';

const ROWS = ['йцукенгшщзх', 'фывапролджэ'];
const ROW3 = 'ячсмитьбю';

interface Props {
  onKey: (ch: string) => void;
  onBackspace: () => void;
  /** Chèn dấu trọng âm sau chữ vừa gõ. */
  onStress?: () => void;
  /** Phím Enter: kiểm tra / gửi (ô một dòng) hoặc xuống dòng (ô nhiều dòng). */
  onEnter?: () => void;
  /** Esc: đóng bàn phím. */
  onClose?: () => void;
  id?: string;
}

export function Keyboard({ onKey, onBackspace, onStress, onEnter, onClose, id }: Props) {
  const [upper, setUpper] = useState(false);
  const keep = (e: Event) => e.preventDefault(); // giữ focus ở ô nhập
  const press = (ch: string) => {
    onKey(upper ? ch.toUpperCase() : ch);
    if (upper) setUpper(false);
  };
  const letter = (ch: string) => (
    <button
      type="button"
      key={ch}
      class={s.key}
      lang="ru"
      onMouseDown={keep}
      onClick={() => press(ch)}
    >
      {upper ? ch.toUpperCase() : ch}
    </button>
  );
  return (
    <div
      id={id}
      class={s.kb}
      role="group"
      aria-label="Bàn phím chữ Nga"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && onClose) {
          e.stopPropagation();
          onClose();
        }
      }}
    >
      {ROWS.map((row) => (
        <div class={s.kbRow} key={row}>
          {[...row].map(letter)}
        </div>
      ))}
      <div class={s.kbRow}>
        <button
          type="button"
          class={cls(s.key, s.fn)}
          aria-pressed={upper}
          aria-label="Chữ hoa"
          onMouseDown={keep}
          onClick={() => setUpper((u) => !u)}
        >
          ⇧
        </button>
        {[...ROW3].map(letter)}
        <button
          type="button"
          class={cls(s.key, s.fn)}
          onMouseDown={keep}
          onClick={onBackspace}
          aria-label="Xoá lùi"
        >
          ⌫
        </button>
      </div>
      <div class={s.kbRow}>
        {letter('ё')}
        {letter('ъ')}
        {onStress && (
          <button
            type="button"
            class={s.key}
            onMouseDown={keep}
            onClick={onStress}
            aria-label="Dấu trọng âm"
          >
            ´
          </button>
        )}
        <button
          type="button"
          class={cls(s.key, s.space)}
          onMouseDown={keep}
          onClick={() => onKey(' ')}
          aria-label="Dấu cách"
        >
          ␣
        </button>
        {onEnter && (
          <button
            type="button"
            class={cls(s.key, s.fn)}
            onMouseDown={keep}
            onClick={onEnter}
            aria-label="Enter"
          >
            ↵
          </button>
        )}
      </div>
    </div>
  );
}
