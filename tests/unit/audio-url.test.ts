import { describe, expect, it } from 'vitest';
import {
  SLOW_RATE,
  audioUrl,
  hasHumanAudio,
  keyOf,
  machineUrl,
  requestId,
  setHumanAudio,
} from '../../src/lib/audio';

const req = { text: 'Э́то мой брат.', voice: 'kseniya', bucket: 'a1' };

describe('audio: ưu tiên bản thu người thật', () => {
  it('không có bản thu người thật → file giọng máy theo cấp', () => {
    setHumanAudio([]);
    expect(hasHumanAudio(req)).toBe(false);
    expect(audioUrl(req)).toBe(machineUrl(req));
    expect(audioUrl(req)).toMatch(new RegExp(`audio/a1/${keyOf(req)}\\.mp3$`));
  });
  it('có file cùng tên trong audio/human → dùng file đó trước', () => {
    setHumanAudio([keyOf(req)]);
    expect(hasHumanAudio(req)).toBe(true);
    expect(audioUrl(req)).toMatch(new RegExp(`audio/human/${keyOf(req)}\\.mp3$`));
    // Giọng khác (tên file khác) không bị ảnh hưởng.
    expect(hasHumanAudio({ ...req, voice: 'xenia' })).toBe(false);
    setHumanAudio([]);
  });
  it('nghe chậm 0,75× là một yêu cầu phát riêng', () => {
    expect(SLOW_RATE).toBe(0.75);
    expect(requestId({ ...req, rate: SLOW_RATE })).not.toBe(requestId(req));
  });
});
