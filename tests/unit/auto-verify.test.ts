import { describe, expect, it } from 'vitest';
import { autoVerify, type AutoInputs } from '../../scripts/lib/auto-verify';

const base = (over: Partial<AutoInputs> = {}): AutoInputs => ({
  stress: {
    words: {
      кни́га: { kind: 'verified' },
      Никола́евна: { kind: 'unknown' },
      купи́шь: { kind: 'quoted' },
      го́лова: { kind: 'distractor' },
    },
    caseIssues: [{ id: 'kniga', file: 'u.json', cell: 'pl1', form: 'кни́г', kind: 'suspect' }],
  },
  asr: { files: { k1: { ok: true, score: 1 }, k2: { ok: false, score: 0.5, heard: 'Покси' } } },
  intonation: { items: { k3: { ok: false, fails: ['ИК-4: …'], text: 'А ру́чка?' } } },
  human: new Set(),
  ...over,
});

describe('autoVerify', () => {
  it('đạt khi trọng âm khớp từ điển và audio được Whisper nghe đúng', () => {
    const r = autoVerify(
      { ru: 'Э́то кни́га.' },
      'u.json',
      [{ text: 'Э́то кни́га.', key: 'k1' }],
      base(),
    );
    expect(r).toEqual({ ok: true, notes: [] });
  });

  it('chưa đạt khi có từ không từ điển nào có', () => {
    const r = autoVerify({ ru: 'А́нна Никола́евна' }, 'u.json', [], base());
    expect(r.ok).toBe(false);
    expect(r.notes[0]).toContain('Никола́евна');
  });

  it('dạng sai cố ý (distractor) và dạng trích trong câu cảnh báo không làm hỏng kết quả', () => {
    const r = autoVerify(
      { options: [{ text: 'го́лова' }], explain: 'Người Việt hay đọc nhầm «купи́шь».' },
      'u.json',
      [],
      base(),
    );
    expect(r.ok).toBe(true);
    const q = autoVerify({ explain: 'Đọc là «купи́шь».' }, 'u.json', [], base());
    expect(q.ok).toBe(false);
  });

  it('audio Whisper nghe lệch → chưa đạt, trừ khi đã có bản thu người thật', () => {
    const item = { ru: 'Такси́' };
    const audio = [{ text: 'Такси́', key: 'k2' }];
    expect(autoVerify(item, 'u.json', audio, base()).notes[0]).toContain('Покси');
    expect(autoVerify(item, 'u.json', audio, base({ human: new Set(['k2']) })).ok).toBe(true);
  });

  it('câu ngữ điệu không đạt mẫu ИК → chưa đạt', () => {
    const r = autoVerify(
      { ru: 'А ру́чка?' },
      'u.json',
      [{ text: 'А ру́чка?', key: 'k3' }],
      base({
        asr: { files: { k3: { ok: true, score: 1 } } },
      }),
    );
    expect(r.notes.join()).toContain('ngữ điệu');
  });

  it('ô bảng cách lệch nguồn chỉ tính cho phần chứa bảng đó', () => {
    expect(autoVerify({ id: 'kniga', ru: 'кни́га' }, 'u.json', [], base()).ok).toBe(false);
    expect(autoVerify({ id: 'kniga', ru: 'кни́га' }, 'other.json', [], base()).ok).toBe(true);
  });

  it('chưa chạy đối chiếu trọng âm → chưa đạt', () => {
    expect(autoVerify({ ru: 'кни́га' }, 'u.json', [], base({ stress: null })).ok).toBe(false);
  });
});
