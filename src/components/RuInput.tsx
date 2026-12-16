/**
 * Ô nhập tiếng Nga: hỗ trợ bàn phím ảo ЙЦУКЕН và gõ chuyển tự (zh → ж…).
 * Chuyển tự bật/tắt trong Cài đặt hoặc ngay cạnh ô nhập; lựa chọn được lưu.
 */
import { Keyboard as KeyboardIcon } from 'lucide-preact';
import { useRef, useState } from 'preact/hooks';
import { t } from '../lib/i18n';
import { STRESS } from '../lib/russian';
import { updateSettings, useSettings } from '../lib/store';
import { translitStep } from '../lib/translit';
import { Keyboard } from './Keyboard';
import { Button, cls } from './ui';
import s from './RuInput.module.css';

interface Props {
  value: string;
  onInput: (v: string) => void;
  label: string;
  /** Ẩn nhãn (vẫn đọc được bằng trình đọc màn hình). */
  hideLabel?: boolean;
  multiline?: boolean;
  inline?: boolean;
  disabled?: boolean;
  id?: string;
  onEnter?: () => void;
  invalid?: boolean;
}

let seq = 0;

export function RuInput({
  value,
  onInput,
  label,
  hideLabel,
  multiline,
  inline,
  disabled,
  id,
  onEnter,
  invalid,
}: Props) {
  const settings = useSettings();
  const [kb, setKb] = useState(false);
  const [autoId] = useState(() => id ?? `ru-input-${++seq}`);
  const ref = useRef<HTMLInputElement & HTMLTextAreaElement>(null);

  const insert = (text: string, replaceBefore = 0) => {
    const el = ref.current;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    const next = value.slice(0, start - replaceBefore) + text + value.slice(end);
    onInput(next);
    const caret = start - replaceBefore + text.length;
    requestAnimationFrame(() => el?.setSelectionRange(caret, caret));
  };

  const onBeforeInput = (e: InputEvent) => {
    if (!settings.translit || e.inputType !== 'insertText' || !e.data || e.data.length !== 1)
      return;
    const el = ref.current;
    if (!el) return;
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const before = value.slice(0, start);
    const converted = translitStep(before, e.data);
    if (converted === before + e.data) return; // không đổi → để trình duyệt tự xử lý
    e.preventDefault();
    const next = converted + value.slice(end);
    onInput(next);
    requestAnimationFrame(() => el.setSelectionRange(converted.length, converted.length));
  };

  const common = {
    id: autoId,
    ref,
    class: s.input,
    value,
    lang: 'ru',
    disabled,
    spellcheck: false,
    autocomplete: 'off',
    autocapitalize: 'off' as const,
    'aria-invalid': invalid || undefined,
    onInput: (e: Event) => onInput((e.currentTarget as HTMLInputElement).value),
    onBeforeInput: onBeforeInput as never,
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !multiline && onEnter) {
        e.preventDefault();
        onEnter();
      }
    },
  };

  return (
    <span class={cls(s.wrap, inline && s.inline)}>
      <label for={autoId} class={hideLabel ? 'visually-hidden' : undefined}>
        {label}
      </label>
      <span class={s.field}>
        {multiline ? <textarea {...common} rows={4} /> : <input type="text" {...common} />}
        {!disabled && (
          <Button
            variant="secondary"
            iconOnly
            aria-label={t('ex.keyboard')}
            aria-pressed={kb}
            aria-controls={kb ? `${autoId}-kb` : undefined}
            onClick={() => setKb((k) => !k)}
          >
            <KeyboardIcon size={20} aria-hidden="true" />
          </Button>
        )}
      </span>
      {!disabled && !inline && (
        <span class={s.tools}>
          <label class={s.toggle}>
            <input
              type="checkbox"
              checked={settings.translit}
              onChange={(e) => void updateSettings({ translit: e.currentTarget.checked })}
            />
            {t('ex.translit')} <span class="muted">(zh → ж, sh → ш, ya → я)</span>
          </label>
        </span>
      )}
      {kb && !disabled && (
        <span id={`${autoId}-kb`}>
          <Keyboard
            onKey={(ch) => insert(ch)}
            onStress={() => insert(STRESS)}
            onBackspace={() => {
              const el = ref.current;
              const start = el?.selectionStart ?? value.length;
              const end = el?.selectionEnd ?? value.length;
              if (start !== end) insert('');
              else if (start > 0) insert('', 1);
            }}
          />
        </span>
      )}
    </span>
  );
}
