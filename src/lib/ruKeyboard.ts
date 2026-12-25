/**
 * Bàn phím chữ Nga trên màn hình: khi nào tự mở, và nhận ra máy đã có bàn phím tiếng Nga.
 * Mọi thứ chạy trên máy; chỉ lưu một cờ trong cài đặt.
 */
import type { RuKeyboardMode } from './storage/types';

const CYR = /[а-яё]/i;

/** Chuỗi có chữ Kirin không (để nhận ra người học đang gõ bằng bàn phím Nga của máy). */
export function hasCyrillic(s: string | null | undefined): boolean {
  return !!s && CYR.test(s);
}

/**
 * Bàn phím ảo có tự mở khi người học bấm vào ô gõ không.
 * «auto»: chỉ khi app chưa nhận ra bàn phím Nga của máy; «always»: luôn mở; «button»: chỉ khi bấm nút.
 */
export function autoOpens(mode: RuKeyboardMode, detected: boolean): boolean {
  return mode === 'always' || (mode === 'auto' && !detected);
}

/**
 * Sự kiện `beforeinput` do bàn phím của máy sinh ra có chữ Kirin không. Bàn phím ảo của app chèn chữ
 * thẳng vào giá trị nên không sinh sự kiện này; chế độ gõ Latin chỉ sinh chữ Latin.
 */
export function isNativeCyrillicInput(inputType: string, data: string | null): boolean {
  // Dán hoặc kéo thả chữ Kirin không chứng tỏ máy có bàn phím Nga.
  if (inputType === 'insertFromPaste' || inputType === 'insertFromDrop') return false;
  return inputType.startsWith('insert') && hasCyrillic(data);
}

interface LayoutMap {
  get(code: string): string | undefined;
}
interface KeyboardApi {
  getLayoutMap?: () => Promise<LayoutMap>;
}

/**
 * Chrome / Edge trên máy tính cho biết bố cục bàn phím đang dùng (`navigator.keyboard.getLayoutMap`).
 * Phím Q ra chữ «й» nghĩa là bố cục tiếng Nga đang bật. Trình duyệt khác không có API này → false.
 */
export async function layoutIsRussian(): Promise<boolean> {
  const kb = (navigator as Navigator & { keyboard?: KeyboardApi }).keyboard;
  if (!kb?.getLayoutMap) return false;
  try {
    const map = await kb.getLayoutMap();
    return hasCyrillic(map.get('KeyQ'));
  } catch {
    return false;
  }
}

/** Máy dùng màn hình cảm ứng là chính (điện thoại, máy tính bảng). */
export function coarsePointer(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
}
