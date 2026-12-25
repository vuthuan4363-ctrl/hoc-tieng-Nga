/**
 * Phím tắt ở màn hình bài tập (máy tính):
 * - 1–9: chọn đáp án thứ n (phần tử có `data-choice`, theo thứ tự trên màn hình);
 * - Enter: bấm nút chính đang hiện (`data-hotkey="enter"`: «Kiểm tra» hoặc «Tiếp tục»);
 * - Space: nghe lại audio của câu (`data-hotkey="replay"`); khi đang gõ trong ô nhập thì dùng Ctrl + Space.
 *
 * Không đè lên phím gốc của nút, liên kết, ô chọn: Space / Enter trên một nút vẫn bấm nút đó như bình thường,
 * nên người dùng bàn phím và trình đọc màn hình không bị ảnh hưởng.
 */

export type HotkeyAction =
  { kind: 'choice'; index: number } | { kind: 'enter' } | { kind: 'replay' };

/** Loại phần tử đang có focus, đủ để quyết định phím tắt. */
export type FocusKind = 'typing' | 'control' | 'none';

export interface KeyLike {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
}

export function focusKind(el: Element | null): FocusKind {
  if (!el || el === document.body || el === document.documentElement) return 'none';
  if (el.matches('textarea, select, [contenteditable="true"]')) return 'typing';
  if (el instanceof HTMLInputElement) {
    const t = el.type;
    return t === 'radio' || t === 'checkbox' || t === 'button' || t === 'submit'
      ? 'control'
      : 'typing';
  }
  if (el.closest('button, a[href], summary, [role="button"], [role="link"], [role="tab"]'))
    return 'control';
  return 'none';
}

export function hotkeyAction(e: KeyLike, focus: FocusKind): HotkeyAction | null {
  if (e.altKey || e.metaKey) return null;
  if (e.key === ' ' || e.key === 'Spacebar') {
    if (e.ctrlKey) return { kind: 'replay' };
    return focus === 'none' ? { kind: 'replay' } : null;
  }
  if (e.ctrlKey) return null;
  if (/^[1-9]$/.test(e.key))
    return focus === 'typing' ? null : { kind: 'choice', index: +e.key - 1 };
  if (e.key === 'Enter' && !e.shiftKey) return focus === 'none' ? { kind: 'enter' } : null;
  return null;
}

/** Thực hiện phím tắt trong vùng bài tập `root` (và chân màn hình `footer`). Trả về true nếu đã xử lý. */
export function runHotkey(a: HotkeyAction, root: ParentNode, footer: ParentNode | null): boolean {
  const pick = (sel: string): HTMLElement | null =>
    root.querySelector<HTMLElement>(sel) ?? footer?.querySelector<HTMLElement>(sel) ?? null;
  let el: HTMLElement | null;
  if (a.kind === 'choice') {
    const all = [...root.querySelectorAll<HTMLElement>('[data-choice]')];
    el = all[a.index] ?? null;
  } else if (a.kind === 'enter') {
    el = pick('[data-hotkey="enter"]');
  } else {
    el = pick('[data-hotkey="replay"]');
  }
  if (!el || (el as HTMLButtonElement).disabled) return false;
  el.click();
  return true;
}
