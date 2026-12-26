import { describe, expect, it } from 'vitest';
import {
  RU_TIMEZONES,
  analyticsPath,
  blockReason,
  coarseDevice,
  goalEvent,
  type Env,
} from '../../src/lib/analytics';
import { DEFAULT_SITE_CONFIG, parseSiteConfig, type SiteConfig } from '../../src/lib/siteConfig';
import type { Goal } from '../../src/lib/planner/types';

const cfg = (a: Partial<SiteConfig['analytics']> = {}): SiteConfig => ({
  ...DEFAULT_SITE_CONFIG,
  analytics: {
    ...DEFAULT_SITE_CONFIG.analytics,
    websiteId: '0d8f8f5e-1111-4222-8333-444455556666',
    host: 'https://dem.example.org',
    disabledHosts: ['yandexcloud.net'],
    ...a,
  },
});
const env = (e: Partial<Env> = {}): Env => ({
  timeZone: 'Asia/Ho_Chi_Minh',
  languages: ['vi-VN', 'vi', 'en'],
  doNotTrack: false,
  hostname: 'vuthuan4363-ctrl.github.io',
  ...e,
});

describe('bộ đếm ẩn danh: khi nào được bật', () => {
  it('chưa cấu hình mã site hoặc máy chủ: tắt', () => {
    expect(blockReason(DEFAULT_SITE_CONFIG, env())).toBe('off');
    expect(blockReason(cfg({ host: '' }), env())).toBe('off');
    expect(blockReason(cfg({ websiteId: '' }), env())).toBe('off');
  });
  it('cấu hình đủ, người dùng ở Việt Nam: được hỏi', () => {
    expect(blockReason(cfg(), env())).toBeNull();
  });
  it('múi giờ thuộc Nga: tắt hẳn', () => {
    for (const tz of [
      'Europe/Moscow',
      'Europe/Kaliningrad',
      'Asia/Vladivostok',
      'Europe/Simferopol',
    ])
      expect(blockReason(cfg(), env({ timeZone: tz }))).toBe('russia');
    expect(RU_TIMEZONES.size).toBeGreaterThanOrEqual(27);
    // Múi giờ giống giờ Moskva nhưng ngoài Nga thì không tắt.
    expect(blockReason(cfg(), env({ timeZone: 'Europe/Minsk' }))).toBeNull();
  });
  it('ngôn ngữ trình duyệt ru hoặc ru-RU: tắt hẳn', () => {
    expect(blockReason(cfg(), env({ languages: ['ru-RU'] }))).toBe('russia');
    expect(blockReason(cfg(), env({ languages: ['vi', 'RU'] }))).toBe('russia');
    expect(blockReason(cfg(), env({ languages: ['uk-UA'] }))).toBeNull();
  });
  it('Do Not Track / Global Privacy Control: tắt', () => {
    expect(blockReason(cfg(), env({ doNotTrack: true }))).toBe('dnt');
  });
  it('bản web đặt tại Nga (tên miền trong disabledHosts): tắt', () => {
    expect(blockReason(cfg(), env({ hostname: 'hoc.website.yandexcloud.net' }))).toBe('host');
  });
  it('cấu hình chỉ nhận máy chủ https', () => {
    const c = parseSiteConfig({ analytics: { websiteId: 'x', host: 'http://dem.example.org' } });
    expect(c.analytics.host).toBe('');
    expect(blockReason(c, env())).toBe('off');
  });
});

describe('đường dẫn gửi đi', () => {
  const p = (...segments: string[]) => analyticsPath({ segments });
  it('giữ phần định danh nội dung, bỏ phần thừa', () => {
    expect(p('')).toBe('/');
    expect(p('unit', 'a1-03', 'vocab')).toBe('/unit/a1-03/vocab');
    expect(p('unit', 'a1-03', 'vocab', 'extra')).toBe('/unit/a1-03/vocab');
    expect(p('exam', 'a2', 'real')).toBe('/exam/a2/real');
    expect(p('dictionary', 'привет')).toBe('/dictionary');
    expect(p('settings')).toBe('/settings');
  });
  it('không bao giờ gửi mã mời hay đoạn lạ', () => {
    expect(p('invite', 'NGA-TEST-CQDE')).toBe('/khac');
    expect(p('lạ')).toBe('/khac');
    expect(p('library', 'Truyện có dấu')).toBe('/library');
  });
});

describe('giá trị sự kiện', () => {
  const base: Goal = {
    id: 'g',
    fromLevel: 'a0',
    target: { kind: 'level', level: 'a2' },
    deadline: { kind: 'months', months: 6 },
    budget: { daysPerWeek: 5, minutesPerDay: 30, weekdays: [] },
    priority: 'balanced',
    createdAt: 0,
  };
  it('mục tiêu: cấp đầu → đích, số tháng', () => {
    expect(goalEvent(base, '2026-12-26')).toEqual({
      tu: 'a0',
      den: 'a2',
      lo_trinh: 'a0 → a2',
      so_thang: 6,
    });
    expect(
      goalEvent({ ...base, deadline: { kind: 'date', date: '2027-06-26' } }, '2026-12-26').so_thang,
    ).toBe(6);
  });
  it('loại máy và trình duyệt thô', () => {
    expect(
      coarseDevice(
        'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36',
      ),
    ).toEqual({ thiet_bi: 'điện thoại', trinh_duyet: 'Chrome' });
    expect(
      coarseDevice(
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 Version/17.0 Safari/605.1.15',
      ),
    ).toEqual({ thiet_bi: 'máy tính', trinh_duyet: 'Safari' });
  });
});
