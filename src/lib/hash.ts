/**
 * Hàm băm cyrb53 (public domain, bryc) — nhanh, ổn định, chạy giống hệt nhau
 * ở trình duyệt và Node. Dùng để đặt tên file audio theo nội dung.
 */
export function cyrb53(str: string, seed = 0): number {
  let h1 = 0xdeadbeef ^ seed;
  let h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
  h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
  h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}

/** Phiên bản của cách sinh audio — tăng lên khi đổi tham số TTS để sinh lại toàn bộ. */
export const AUDIO_VERSION = 1;

/** Khoá audio cho (giọng, văn bản có trọng âm). */
export function audioKey(voice: string, text: string): string {
  const norm = text.normalize('NFC').replace(/\s+/g, ' ').trim();
  return cyrb53(`v${AUDIO_VERSION}|${voice}|${norm}`).toString(36);
}
