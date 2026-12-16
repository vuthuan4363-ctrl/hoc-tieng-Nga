import type { Verdict } from '../../lib/grading';
import { cyrb53 } from '../../lib/hash';

export interface Outcome {
  score: number;
  verdict: Verdict;
  answer: string;
  expected: string;
  explanation: string;
}

export interface ExProps<E> {
  ex: E;
  bucket: string;
  onDone: (o: Outcome) => void;
}

/** Xáo trộn ổn định theo seed (để cùng một bài luôn có cùng thứ tự — dễ test, dễ nói chuyện với giáo viên). */
export function seededShuffle<T>(arr: readonly T[], seed: string): T[] {
  const out = [...arr];
  let s = cyrb53(seed);
  const rand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  // Tránh trường hợp xáo xong vẫn y nguyên thứ tự ban đầu.
  if (out.length > 1 && out.every((x, i) => x === arr[i])) out.push(out.shift()!);
  return out;
}

export function verdictOf(score: number): Verdict {
  return score >= 1 ? 'correct' : score > 0 ? 'almost' : 'wrong';
}
