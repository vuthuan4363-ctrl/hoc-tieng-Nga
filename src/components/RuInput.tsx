/**
 * Ô nhập tiếng Nga: bàn phím ảo ЙЦУКЕН và gõ phiên âm Latin tự đổi sang Kirin (zh → ж…).
 *
 * Bàn phím ảo (Cài đặt «Bàn phím chữ Nga trên màn hình»):
 * - «Tự động»: mở khi bấm vào ô gõ, cho tới khi app nhận ra máy đã có bàn phím tiếng Nga (người học gõ
 *   chữ Kirin bằng bàn phím của máy, hoặc Chrome báo bố cục tiếng Nga). Sau đó chỉ mở khi bấm nút.
 * - «Luôn hiện khi gõ» / «Chỉ khi bấm nút».
 * Chỉ ô đang được chọn gần nhất mới hiện bàn phím (một trang có nhiều ô thì không mở nhiều bàn phím).
 * Trên màn hình cảm ứng, khi bàn phím ảo mở thì ô nhập đặt `inputmode="none"` để bàn phím của máy không
 * che lên.
 */
import { Keyboard as KeyboardIcon } from 'lucide-preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { t } from '../lib/i18n';
import {
  autoOpens,
  coarsePointer,
  isNativeCyrillicInput,
  layoutIsRussian,
} from '../lib/ruKeyboard';
import { STRESS } from '../lib/russian';
import { currentSettings, updateSettings, useSettings } from '../lib/store';
import { TRANSLIT_RULES, translitStep } from '../lib/translit';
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
  /**
   * Ô gõ cả tiếng Việt lẫn tiếng Nga (ô tìm từ điển): không gõ phiên âm Latin, bàn phím ảo chỉ mở khi
   * bấm nút.
   */
  mixed?: boolean;
  type?: 'text' | 'search';
  inputClass?: string;
}

let seq = 0;

/* Ô đang được chọn gần nhất: chỉ ô này tự mở bàn phím ảo. */
let active: string | null = null;
const listeners = new Set<(id: string | null) => void>();
function setActive(id: string | null) {
  active = id;
  for (const l of listeners) l(id);
}

let layoutChecked = false;
function markDetected() {
  if (!currentSettings().ruLayoutDetected) void updateSettings({ ruLayoutDetected: true });
}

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
  mixed,
  type = 'text',
  inputClass,
}: Props) {
  const settings = useSettings();
  const [autoId] = useState(() => id ?? `ru-input-${++seq}`);
  const [isActive, setIsActive] = useState(() => active === autoId);
  /** Người học tự bấm nút / Esc: ghi đè chế độ tự động cho ô này. */
  const [manual, setManual] = useState<boolean | null>(null);
  const ref = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  const translitOn = settings.translit && !mixed;

  useEffect(() => {
    const l = (a: string | null) => setIsActive(a === autoId);
    listeners.add(l);
    return () => {
      listeners.delete(l);
      if (active === autoId) active = null;
    };
  }, [autoId]);

  // Chrome / Edge máy tính: hỏi bố cục bàn phím một lần mỗi phiên.
  useEffect(() => {
    if (layoutChecked || settings.ruKeyboard !== 'auto' || settings.ruLayoutDetected) return;
    layoutChecked = true;
    void layoutIsRussian().then((ru) => ru && markDetected());
  }, [settings.ruKeyboard, settings.ruLayoutDetected]);

  const auto = !mixed && autoOpens(settings.ruKeyboard, settings.ruLayoutDetected);
  const open = !disabled && (manual ?? (auto && isActive));
  // Cảm ứng: khi bàn phím ảo sẽ mở thì không gọi bàn phím của máy.
  const noNative = !disabled && (manual ?? auto) && coarsePointer();

  const refocus = () => {
    const el = ref.current;
    if (!el || document.activeElement !== el || !coarsePointer()) return;
    // Đổi inputmode chỉ có tác dụng khi ô được chọn lại.
    requestAnimationFrame(() => {
      el.blur();
      el.focus();
    });
  };
  const toggle = (next: boolean) => {
    setManual(next);
    if (next) setActive(autoId);
    refocus();
  };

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
    if (isNativeCyrillicInput(e.inputType, e.data)) markDetected();
    if (!translitOn || e.inputType !== 'insertText' || !e.data || e.data.length !== 1) return;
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
    class: cls(s.input, inputClass),
    value,
    lang: mixed ? undefined : 'ru',
    disabled,
    spellcheck: false,
    autocomplete: 'off',
    autocapitalize: 'off' as const,
    inputMode: noNative ? ('none' as const) : undefined,
    'aria-invalid': invalid || undefined,
    onFocus: () => setActive(autoId),
    onInput: (e: Event) => onInput((e.currentTarget as HTMLInputElement).value),
    onBeforeInput: onBeforeInput as never,
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !multiline && onEnter) {
        e.preventDefault();
        onEnter();
      } else if (e.key === 'Escape' && open) {
        e.preventDefault();
        e.stopPropagation();
        toggle(false);
      }
    },
  };

  const kbId = `${autoId}-kb`;
  return (
    <span class={cls(s.wrap, inline && s.inline)}>
      <label for={autoId} class={hideLabel ? 'visually-hidden' : undefined}>
        {label}
      </label>
      <span class={s.field}>
        {multiline ? <textarea {...common} rows={4} /> : <input type={type} {...common} />}
        {!disabled && (
          <Button
            variant="secondary"
            iconOnly
            aria-label={t('ex.keyboard')}
            aria-pressed={open}
            aria-controls={open ? kbId : undefined}
            onMouseDown={(e: Event) => e.preventDefault()}
            onClick={() => toggle(!open)}
          >
            <KeyboardIcon size={20} aria-hidden="true" />
          </Button>
        )}
      </span>
      {!disabled && !inline && !mixed && (
        <span class={s.tools}>
          <label class={s.toggle}>
            <input
              type="checkbox"
              checked={settings.translit}
              onChange={(e) => void updateSettings({ translit: e.currentTarget.checked })}
            />
            {t('ex.translit')} <span class="muted">(zh → ж, sh → ш, ya → я)</span>
          </label>
          {settings.translit && <TranslitRules />}
        </span>
      )}
      {open && (
        <Keyboard
          id={kbId}
          onKey={(ch) => insert(ch)}
          onStress={mixed ? undefined : () => insert(STRESS)}
          onEnter={multiline ? () => insert('\n') : onEnter}
          onClose={() => {
            toggle(false);
            ref.current?.focus();
          }}
          onBackspace={() => {
            const el = ref.current;
            const start = el?.selectionStart ?? value.length;
            const end = el?.selectionEnd ?? value.length;
            if (start !== end) insert('');
            else if (start > 0) insert('', 1);
          }}
        />
      )}
    </span>
  );
}

/** Bảng quy tắc gõ phiên âm Latin, xem nhanh ngay cạnh ô nhập. */
function TranslitRules() {
  return (
    <details class={s.rules}>
      <summary>Bảng quy tắc</summary>
      <dl class={s.rulesGrid}>
        {TRANSLIT_RULES.map(([lat, cyr]) => (
          <div key={cyr}>
            <dt>{lat}</dt>
            <dd lang="ru">{cyr}</dd>
          </div>
        ))}
      </dl>
      <p class="muted">Gõ s rồi x để ra «сх» (схе́ма).</p>
    </details>
  );
}
