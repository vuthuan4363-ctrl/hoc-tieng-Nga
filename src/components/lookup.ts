/** Trạng thái toàn cục của thẻ tra từ (một thẻ mở tại một thời điểm). */
type Listener = (s: LookupState | null) => void;
export interface LookupState {
  word: string;
  /** Phần tử mở thẻ — trả focus về đây khi đóng. */
  opener: HTMLElement | null;
}
let state: LookupState | null = null;
const listeners = new Set<Listener>();

export function openLookup(word: string, opener: HTMLElement | null): void {
  state = { word, opener };
  listeners.forEach((l) => l(state));
}
export function closeLookup(): void {
  const opener = state?.opener;
  state = null;
  listeners.forEach((l) => l(null));
  opener?.focus();
}
export function onLookup(l: Listener): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}
