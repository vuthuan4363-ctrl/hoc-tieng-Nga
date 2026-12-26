import { describe, expect, it } from 'vitest';
import { INSTALL_OFFER_KEY, detectPlatform, takeInstallOffer } from '../../src/lib/install';
import { MemoryProgressStore } from '../../src/lib/storage/memory-store';

describe('detectPlatform', () => {
  it('nhận iPhone, iPad (kể cả iPadOS tự xưng Macintosh), Android, máy khác', () => {
    expect(
      detectPlatform(
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 Version/17.5 Mobile/15E148 Safari/604.1',
      ),
    ).toBe('ios');
    const mac =
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15';
    expect(detectPlatform(mac, 5)).toBe('ios');
    expect(detectPlatform(mac, 0)).toBe('other');
    expect(
      detectPlatform(
        'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36',
      ),
    ).toBe('android');
    expect(
      detectPlatform(
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36',
      ),
    ).toBe('other');
  });
});

describe('takeInstallOffer', () => {
  it('chỉ mời một lần và ghi cờ ngay khi mời', async () => {
    const store = new MemoryProgressStore();
    expect(await takeInstallOffer(store, false)).toBe(true);
    expect(await store.getMeta(INSTALL_OFFER_KEY)).toBeTypeOf('string');
    expect(await takeInstallOffer(store, false)).toBe(false);
  });
  it('không mời khi app đã chạy dạng cài đặt, và không đánh dấu', async () => {
    const store = new MemoryProgressStore();
    expect(await takeInstallOffer(store, true)).toBe(false);
    expect(await store.getMeta(INSTALL_OFFER_KEY)).toBeUndefined();
  });
});
