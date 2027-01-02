import { beforeEach, describe, expect, it } from 'vitest';
import { missingStress } from '../../src/lib/russian';
import {
  INSTRUCTION_RU,
  effectiveMode,
  instructionRu,
  placementPromptRu,
  promptRuOf,
  resetRuTasksCache,
  ruTasksOn,
  setRuTasks,
  taskModeOf,
} from '../../src/lib/taskLang';

const mem = new Map<string, string>();
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => void mem.set(k, v),
    removeItem: (k: string) => void mem.delete(k),
  },
});

/** Mọi file dữ liệu nội dung (trừ schema và file sinh tự động). */
const contentFiles = import.meta.glob(
  ['../../content/**/*.json', '!../../content/schema/**', '!../../content/_generated/**'],
  { import: 'default', eager: true },
) as Record<string, unknown>;

/** Mọi đề bài (instruction) trong dữ liệu nội dung. */
function instructions(): string[] {
  const out = new Set<string>();
  const walk = (o: unknown) => {
    if (Array.isArray(o)) o.forEach(walk);
    else if (o && typeof o === 'object') {
      const r = o as Record<string, unknown>;
      if (typeof r.instruction === 'string' && typeof r.type === 'string' && !r.instructionRu)
        out.add(r.instruction);
      Object.values(r).forEach(walk);
    }
  };
  Object.values(contentFiles).forEach(walk);
  return [...out];
}

const unstressed = (s: string) =>
  (s.match(/[\p{Script=Cyrillic}\u0301]+/gu) ?? []).filter((w) => missingStress(w));

describe('ngôn ngữ đề bài theo cấp', () => {
  beforeEach(() => {
    mem.clear();
    resetRuTasksCache();
  });
  it('A0–A1 tiếng Việt + dòng Nga, A2 song ngữ, B1+ tiếng Nga', () => {
    expect(taskModeOf('a0')).toBe('vi');
    expect(taskModeOf('a1')).toBe('vi');
    expect(taskModeOf('a2')).toBe('bi');
    expect(taskModeOf('b1')).toBe('ru');
    expect(taskModeOf('c2')).toBe('ru');
    expect(taskModeOf('common')).toBe('vi');
  });
  it('nút «Đề bằng tiếng Nga» chỉ đổi A2 và được nhớ', () => {
    expect(ruTasksOn()).toBe(false);
    setRuTasks(true);
    resetRuTasksCache();
    expect(ruTasksOn()).toBe(true);
    expect(effectiveMode('a2', true)).toBe('ru');
    expect(effectiveMode('a1', true)).toBe('vi');
    expect(effectiveMode('b1', false)).toBe('ru');
  });
  it('mọi đề bài trong dữ liệu đều có bản tiếng Nga', () => {
    expect(instructions().length).toBeGreaterThan(100);
    const missing = instructions().filter((s) => !instructionRu(s));
    expect(missing).toEqual([]);
  });
  it('đề tiếng Nga có đủ dấu trọng âm', () => {
    for (const [, ru] of INSTRUCTION_RU) expect(unstressed(ru), ru).toEqual([]);
    for (const vi of [
      'Từ «где» nghĩa là gì?',
      'Chọn từ đúng: «Я ду́маю о ___.»',
      'Câu bạn vừa nghe có nghĩa là gì?',
      'Bạn nghe thấy từ nào?',
    ]) {
      const ru = placementPromptRu(vi);
      expect(ru, vi).toBeTruthy();
      expect(unstressed(ru!), ru).toEqual([]);
    }
  });
  it('bảng đề chuẩn dịch đúng các mẫu chính', () => {
    expect(instructionRu('Nghe và chọn đáp án đúng.')).toBe(
      'Прослу́шайте и вы́берите пра́вильный отве́т.',
    );
    expect(instructionRu('Người nói muốn nói «Đây là mẹ». Bấm vào từ sai rồi sửa lại.')).toBe(
      'Найди́те оши́бку и испра́вьте её.',
    );
    expect(instructionRu('Nối nghề nghiệp với nghĩa.')).toBe('Соедини́те слова́ с их значе́нием.');
    expect(instructionRu('Một câu không có trong bảng')).toBeUndefined();
  });
});

describe('câu hỏi lặp lại', () => {
  it('có bản tiếng Nga đủ trọng âm', () => {
    for (const vi of [
      'Câu nào đúng?',
      'Câu nào đúng chuẩn?',
      'Đây là kiểu câu gì?',
      'Bạn nghe thấy từ nào?',
      'Bạn nghe thấy dạng nào?',
      'Câu này nghĩa là gì?',
    ]) {
      const ru = promptRuOf(vi);
      expect(ru, vi).toBeTruthy();
      expect(unstressed(ru!), vi).toEqual([]);
    }
    expect(promptRuOf('Bài kiểm tra vào lúc nào?')).toBeUndefined();
  });
});
