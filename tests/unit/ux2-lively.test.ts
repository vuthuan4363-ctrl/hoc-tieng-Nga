// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Exercise } from '../../content/schema';
import {
  focusKind,
  hotkeyAction,
  runHotkey,
  type KeyLike,
} from '../../src/features/exercises/hotkeys';
import { speakable, tapAllowed } from '../../src/features/exercises/tapAudio';
import { tapForm, tapTexts } from '../../src/lib/tapText';
import { answerFeedback, TONES, VIBRATION } from '../../src/lib/feedback';

const key = (k: string, mods: Partial<KeyLike> = {}): KeyLike => ({
  key: k,
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  shiftKey: false,
  ...mods,
});

describe('phím tắt bài tập', () => {
  it('1–9 chọn đáp án, trừ khi đang gõ', () => {
    expect(hotkeyAction(key('3'), 'none')).toEqual({ kind: 'choice', index: 2 });
    expect(hotkeyAction(key('1'), 'control')).toEqual({ kind: 'choice', index: 0 });
    expect(hotkeyAction(key('3'), 'typing')).toBeNull();
    expect(hotkeyAction(key('0'), 'none')).toBeNull();
  });
  it('Enter chỉ khi không đứng trên nút hay ô nhập (nút tự xử lý Enter)', () => {
    expect(hotkeyAction(key('Enter'), 'none')).toEqual({ kind: 'enter' });
    expect(hotkeyAction(key('Enter'), 'control')).toBeNull();
    expect(hotkeyAction(key('Enter'), 'typing')).toBeNull();
    expect(hotkeyAction(key('Enter', { shiftKey: true }), 'none')).toBeNull();
  });
  it('Space nghe lại; đang gõ hoặc đứng trên nút thì cần Ctrl + Space', () => {
    expect(hotkeyAction(key(' '), 'none')).toEqual({ kind: 'replay' });
    expect(hotkeyAction(key(' '), 'control')).toBeNull();
    expect(hotkeyAction(key(' '), 'typing')).toBeNull();
    expect(hotkeyAction(key(' ', { ctrlKey: true }), 'typing')).toEqual({ kind: 'replay' });
  });
  it('bỏ qua tổ hợp có Alt / Meta và Ctrl + số', () => {
    expect(hotkeyAction(key('1', { altKey: true }), 'none')).toBeNull();
    expect(hotkeyAction(key('1', { ctrlKey: true }), 'none')).toBeNull();
    expect(hotkeyAction(key('Enter', { metaKey: true }), 'none')).toBeNull();
  });

  it('focusKind phân biệt ô gõ, nút / ô chọn và phần còn lại', () => {
    document.body.innerHTML = `
      <input id="t" type="text"><textarea id="ta"></textarea><input id="r" type="radio">
      <button id="b"><span id="bs">x</span></button><p id="p">chữ</p>`;
    const $ = (id: string) => document.getElementById(id);
    expect(focusKind($('t'))).toBe('typing');
    expect(focusKind($('ta'))).toBe('typing');
    expect(focusKind($('r'))).toBe('control');
    expect(focusKind($('bs'))).toBe('control');
    expect(focusKind($('p'))).toBe('none');
    expect(focusKind(document.body)).toBe('none');
  });

  it('runHotkey bấm đúng phần tử, bỏ qua nút bị khoá', () => {
    document.body.innerHTML = `
      <div id="root"><button data-choice>a</button><button data-choice>b</button>
        <button data-hotkey="replay">nghe</button></div>
      <div id="foot"><button data-hotkey="enter" disabled>Kiểm tra</button></div>`;
    const clicks: string[] = [];
    document
      .querySelectorAll('button')
      .forEach((b) => b.addEventListener('click', () => clicks.push(b.textContent!)));
    const root = document.getElementById('root')!;
    const foot = document.getElementById('foot')!;
    expect(runHotkey({ kind: 'choice', index: 1 }, root, foot)).toBe(true);
    expect(runHotkey({ kind: 'choice', index: 5 }, root, foot)).toBe(false);
    expect(runHotkey({ kind: 'replay' }, root, foot)).toBe(true);
    expect(runHotkey({ kind: 'enter' }, root, foot)).toBe(false);
    foot.querySelector('button')!.disabled = false;
    expect(runHotkey({ kind: 'enter' }, root, foot)).toBe(true);
    expect(clicks).toEqual(['b', 'nghe', 'Kiểm tra']);
  });
});

describe('chạm chữ Nga để nghe', () => {
  it('chỉ đọc chữ tiếng Nga thật, không đọc phiên âm, chỗ trống hay tiếng Việt', () => {
    expect(speakable('молоко́')).toBe(true);
    expect(speakable('Нет, э́то кафе́.')).toBe(true);
    expect(speakable('[хлеп]')).toBe(false);
    expect(speakable('Я ___ в Москве́.')).toBe(false);
    expect(speakable('nhà')).toBe(false);
    expect(speakable('đọc giống hệt nhau: кот')).toBe(false);
    expect(speakable('')).toBe(false);
    // Chữ cái lẻ và nhãn có chữ số không đọc.
    expect(speakable('ы')).toBe(false);
    expect(speakable('Ё')).toBe(false);
    expect(speakable('ИК-1')).toBe(false);
    expect(speakable('да')).toBe(true);
  });
  it('tắt ở bài nghe, bài đánh trọng âm và trắc nghiệm có audio', () => {
    const base = { id: 'x', instruction: 'i', skill: 'grammar', difficulty: 1 };
    const mk = (e: object) => ({ ...base, ...e }) as unknown as Exercise;
    expect(tapAllowed(mk({ type: 'mcq', prompt: 'p', options: [] }))).toBe(true);
    expect(tapAllowed(mk({ type: 'mcq', prompt: 'p', options: [], audio: { ru: 'да' } }))).toBe(
      false,
    );
    for (const type of ['listen-choose', 'dictation', 'minimal-pair', 'stress'])
      expect(tapAllowed(mk({ type }))).toBe(false);
    expect(tapAllowed(mk({ type: 'match', pairs: [] }))).toBe(true);
    expect(tapAllowed(mk({ type: 'order-words', sentence: 'а' }))).toBe(true);
  });
  it('liệt kê đúng những chữ chạm được để nghe (để sinh audio lúc build)', () => {
    const base = { id: 'x', instruction: 'i', skill: 'grammar', difficulty: 1 };
    const mk = (e: object) => ({ ...base, ...e }) as unknown as Exercise;
    const opt = (text: string) => ({ text, correct: false });
    expect(
      tapTexts(
        mk({ type: 'mcq', prompt: 'p', options: [opt('Да.'), opt('ы'), opt('[да]'), opt('Нет')] }),
      ),
    ).toEqual(['Да', 'Нет']);
    expect(tapTexts(mk({ type: 'order-words', sentence: 'Я живу́ в Москве́.' }))).toEqual([
      'живу́',
      'Москве́',
    ]);
    expect(
      tapTexts(
        mk({
          type: 'match',
          pairs: [
            { left: 'дом', right: 'nhà' },
            { left: 'кот', right: 'mèo' },
          ],
        }),
      ),
    ).toEqual(['дом', 'кот']);
    expect(
      tapTexts(
        mk({
          type: 'match',
          pairs: [
            { left: 'я', right: 'меня́' },
            { left: 'ты', right: 'тебя́' },
          ],
        }),
      ),
    ).toEqual(['ты', 'меня́', 'тебя́']);
    expect(
      tapTexts(mk({ type: 'listen-choose', audio: { ru: 'да' }, options: [opt('да')] })),
    ).toEqual([]);
    expect(tapForm('«Приве́т!»')).toBe('Приве́т');
    expect(tapForm('е́здить (мы)')).toBe('е́здить');
  });
});

describe('âm thanh và rung phản hồi', () => {
  afterEach(() => vi.unstubAllGlobals());

  function stubAudio() {
    const started: number[] = [];
    class FakeCtx {
      state = 'running';
      currentTime = 0;
      destination = {};
      createOscillator() {
        const o = {
          type: '',
          frequency: { value: 0 },
          connect: (g: unknown) => g,
          start: () => started.push(o.frequency.value),
          stop: () => undefined,
        };
        return o;
      }
      createGain() {
        const g = {
          gain: {
            setValueAtTime: () => undefined,
            linearRampToValueAtTime: () => undefined,
            exponentialRampToValueAtTime: () => undefined,
          },
          connect: (x: unknown) => x,
        };
        return g;
      }
      resume() {
        return Promise.resolve();
      }
    }
    vi.stubGlobal('AudioContext', FakeCtx);
    window.AudioContext = FakeCtx as unknown as typeof AudioContext;
    const vib = vi.fn(() => true);
    Object.defineProperty(navigator, 'vibrate', { value: vib, configurable: true });
    return { started, vib };
  }

  // Chạy trước: AudioContext được tạo ở lần phát đầu tiên và giữ lại cho các lần sau.
  it('tắt trong Cài đặt thì không kêu, không rung', () => {
    const { started, vib } = stubAudio();
    answerFeedback('wrong', { feedbackSound: false, haptics: false });
    expect(started).toEqual([]);
    expect(vib).not.toHaveBeenCalled();
  });

  it('đúng: nốt đi lên; sai: nốt đi xuống; rung ngắn', () => {
    const { started, vib } = stubAudio();
    answerFeedback('correct', { feedbackSound: true, haptics: true });
    expect(started).toEqual(TONES.correct.map((x) => x[0]));
    expect(started[1]!).toBeGreaterThan(started[0]!);
    expect(vib).toHaveBeenCalledWith(VIBRATION.correct);
    started.length = 0;
    answerFeedback('wrong', { feedbackSound: true, haptics: true });
    expect(started[1]!).toBeLessThan(started[0]!);
  });

  it('rung không quá 30 ms mỗi nhịp', () => {
    for (const v of Object.values(VIBRATION))
      for (const ms of [v].flat()) expect(ms).toBeLessThanOrEqual(60);
    expect(VIBRATION.correct).toBeLessThanOrEqual(30);
  });
});
