/**
 * Chuyển văn bản tiếng Nga có dấu trọng âm U+0301 sang cách ghi trọng âm của Silero TTS:
 * dấu `+` đứng TRƯỚC nguyên âm được nhấn (`моя́` → `мо+я`). Trọng âm luôn được truyền tường minh,
 * Silero chạy với put_accent=False / put_yo=False nên không tự đoán trọng âm hay tự thêm ё.
 *
 * - Từ có U+0301: mỗi nguyên âm mang dấu được đánh `+` (từ ghép có hai trọng âm giữ cả hai).
 * - Từ có ё mà không có U+0301: ё luôn được nhấn → `+ё`. Chữ ё được giữ nguyên.
 * - Từ một âm tiết: đánh `+` trừ khi là hư từ không nhấn (giới từ, liên từ, tiểu từ đi kèm: в, на, и, не…).
 * - Từ nhiều âm tiết không có dấu (chỉ được phép với phần đuôi như -нибудь, -либо — xem tts-check.ts) giữ nguyên.
 */
const VOWELS = 'аеёиоуыэюяАЕЁИОУЫЭЮЯ';
const ACUTE = '\u0301';

/** Hư từ một âm tiết thường đọc lướt, không mang trọng âm riêng trong cụm từ. */
const UNSTRESSED = new Set([
  'а',
  'б',
  'бы',
  'в',
  'во',
  'же',
  'ж',
  'и',
  'из',
  'к',
  'ко',
  'ли',
  'ль',
  'на',
  'над',
  'не',
  'ни',
  'но',
  'о',
  'об',
  'от',
  'по',
  'под',
  'пред',
  'при',
  'про',
  'с',
  'со',
  'у',
  'за',
  'до',
  'для',
  'без',
  'то',
  'ведь',
]);

const isVowel = (ch: string) => VOWELS.includes(ch);

function convertWord(word: string): string {
  if (word.includes(ACUTE)) {
    let out = '';
    for (let i = 0; i < word.length; i++) {
      const ch = word[i]!;
      if (ch === ACUTE) continue;
      out += isVowel(ch) && word[i + 1] === ACUTE ? `+${ch}` : ch;
    }
    return out;
  }
  const yo = [...word].findIndex((ch) => ch === 'ё' || ch === 'Ё');
  if (yo >= 0) return word.slice(0, yo) + '+' + word.slice(yo);
  const vowels = [...word].filter(isVowel).length;
  if (vowels === 1 && !UNSTRESSED.has(word.toLowerCase())) {
    const i = [...word].findIndex(isVowel);
    return word.slice(0, i) + '+' + word.slice(i);
  }
  return word;
}

/** Văn bản để đưa vào Silero. Không đổi chữ nào ngoài việc thay U+0301 bằng `+` đặt trước nguyên âm. */
export function toSileroText(text: string): string {
  return text.normalize('NFC').replace(/(?:[а-яёА-ЯЁ]|\u0301)+/g, convertWord);
}
