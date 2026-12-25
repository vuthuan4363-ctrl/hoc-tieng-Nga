import { describe, expect, it } from 'vitest';
import { ttsIssues } from '../../scripts/lib/tts-check';

const YO = { еще: 'ещё', ее: 'её' };

describe('ttsIssues — văn bản đưa vào TTS', () => {
  it('câu có đủ trọng âm và ё thì không có lỗi', () => {
    expect(ttsIssues('Э́то её слова́рь. Он ещё ма́ленький.', YO)).toEqual([]);
  });
  it('từ một âm tiết không cần dấu', () => {
    expect(ttsIssues('Вот мой дом и сад.', YO)).toEqual([]);
  });
  it('không báo thiếu trọng âm ngay sau не́ (не́ был, не́ были)', () => {
    expect(ttsIssues('Мы не́ были до́ма.')).toEqual([]);
    expect(ttsIssues('Мы не были до́ма.').map((i) => i.word)).toEqual(['были']);
  });
  it('báo thiếu trọng âm', () => {
    const r = ttsIssues('Это мой брат.', YO);
    expect(r.map((x) => [x.word, x.kind])).toEqual([['Это', 'stress']]);
  });
  it('báo thiếu ё kể cả khi đã có dấu trọng âm ở chỗ khác', () => {
    const r = ttsIssues('Он еще́ здесь.', YO);
    expect(r.map((x) => x.kind)).toEqual(['yo']);
    expect(r[0]!.message).toContain('ещё');
  });
  it('báo chữ Latin hoặc tiếng Việt lẫn trong văn bản TTS', () => {
    const issues = ttsIssues('Вчера́ я (nữ) зашла́ к подру́ге.');
    expect(issues.map((i) => i.kind)).toEqual(['latin']);
    expect(issues[0]!.word).toBe('nữ');
    expect(ttsIssues('Я пишу́ SMS.').some((i) => i.kind === 'latin')).toBe(true);
    expect(ttsIssues('Его́ зову́т [ɪˈvan] Ива́н.').some((i) => i.kind === 'latin')).toBe(false);
  });
  it('báo dấu trọng âm đặt sau phụ âm', () => {
    const r = ttsIssues('мол\u0301око', YO);
    expect(r.some((x) => x.kind === 'misplaced')).toBe(true);
  });
  it('bỏ qua phiên âm, chữ viết tắt và phần đọc lướt sau gạch nối', () => {
    expect(ttsIssues('[ˈmoʐnə] МГУ, како́й-нибудь, обо мне́', YO)).toEqual([]);
  });
});
