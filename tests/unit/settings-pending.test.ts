import { describe, expect, it } from 'vitest';
import { recoverPendingSettings } from '../../src/lib/store';
import { DEFAULT_SETTINGS } from '../../src/lib/storage/types';

describe('khôi phục cài đặt chưa kịp ghi vào IndexedDB', () => {
  it('không có bản chờ: giữ nguyên', () => {
    expect(recoverPendingSettings(DEFAULT_SETTINGS, null)).toBeNull();
  });
  it('có bản chờ: lấy giá trị mới, giữ các trường khác', () => {
    const r = recoverPendingSettings(
      { ...DEFAULT_SETTINGS, dailyGoalMin: 30 },
      JSON.stringify({ theme: 'dark', fontScale: 1.3 }),
    );
    expect(r).toEqual({ ...DEFAULT_SETTINGS, dailyGoalMin: 30, theme: 'dark', fontScale: 1.3 });
  });
  it('bỏ qua bản chờ hỏng, trường lạ hoặc sai kiểu', () => {
    expect(recoverPendingSettings(DEFAULT_SETTINGS, '{không phải json')).toBeNull();
    expect(recoverPendingSettings(DEFAULT_SETTINGS, '[1,2]')).toBeNull();
    const r = recoverPendingSettings(
      DEFAULT_SETTINGS,
      JSON.stringify({ theme: 'dark', fontScale: 'to', hacked: true }),
    );
    expect(r).toEqual({ ...DEFAULT_SETTINGS, theme: 'dark' });
  });
});
