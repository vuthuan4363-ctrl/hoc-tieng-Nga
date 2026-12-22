/**
 * Danh sách từ tiếng Anh thông dụng (SCOWL mức 10–35, gói `wordlist-english`, chỉ dùng lúc kiểm tra)
 * cho `src/lib/lang-check.ts`.
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

let cache: Set<string> | null = null;

export function englishWords(): Set<string> {
  if (cache) return cache;
  const require = createRequire(import.meta.url);
  const words: string[] = [];
  for (const n of [10, 20, 35]) {
    const file = require.resolve(`wordlist-english/english-words-${n}.json`);
    words.push(...(JSON.parse(readFileSync(file, 'utf8')) as string[]));
  }
  cache = new Set(words.map((w) => w.toLowerCase()));
  return cache;
}
