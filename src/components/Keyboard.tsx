/** Bàn phím chữ Nga ảo (bố cục ЙЦУКЕН). Không lấy focus khỏi ô nhập. */
import { useState } from 'preact/hooks';
import { cls } from './ui';
import s from './RuInput.module.css';

const ROWS = ['ёйцукенгшщзхъ', 'фывапролджэ', 'ячсмитьбю'];

interface Props {
  onKey: (ch: string) => void;
  onBackspace: () => void;
  /** Chèn dấu trọng âm sau chữ vừa gõ. */
  onStress?: () => void;
}

export function Keyboard({ onKey, onBackspace, onStress }: Props) {
  const [upper, setUpper] = useState(false);
  const keep = (e: Event) => e.preventDefault(); // giữ focus ở ô nhập
  const press = (ch: string) => {
    onKey(upper ? ch.toUpperCase() : ch);
    if (upper) setUpper(false);
  };
  return (
    <div class={s.kb} role="group" aria-label="Bàn phím chữ Nga">
      {ROWS.map((row) => (
        <div class={s.kbRow} key={row}>
          {[...row].map((ch) => (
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
          ))}
        </div>
      ))}
      <div class={s.kbRow}>
        <button
          type="button"
          class={cls(s.key, s.wide)}
          aria-pressed={upper}
          onMouseDown={keep}
          onClick={() => setUpper((u) => !u)}
        >
          ⇧ Hoa
        </button>
        <button
          type="button"
          class={cls(s.key, s.space)}
          onMouseDown={keep}
          onClick={() => onKey(' ')}
          aria-label="Dấu cách"
        >
          ␣
        </button>
        {onStress && (
          <button
            type="button"
            class={cls(s.key, s.wide)}
            onMouseDown={keep}
            onClick={onStress}
            aria-label="Dấu trọng âm"
          >
            ´
          </button>
        )}
        <button
          type="button"
          class={cls(s.key, s.wide)}
          onMouseDown={keep}
          onClick={onBackspace}
          aria-label="Xoá lùi"
        >
          ⌫
        </button>
      </div>
    </div>
  );
}
