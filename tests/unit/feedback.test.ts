import { describe, expect, it } from 'vitest';
import {
  feedbackBody,
  feedbackTitle,
  githubIssueUrl,
  mailtoUrl,
  type FeedbackDraft,
} from '../../src/features/feedback/feedback';

const d: FeedbackDraft = {
  kind: 'audio',
  text: '  Từ «молоко́» đọc sai trọng âm & nhanh quá?  ',
  unitId: 'a1-03',
  where: 'Unit a1-03, phần Tổng kết',
  version: '0.9.0',
};

describe('góp ý', () => {
  it('tiêu đề và nội dung kèm mã Unit, phiên bản, không kèm gì khác', () => {
    expect(feedbackTitle(d)).toBe('[Góp ý] Lỗi phát âm · a1-03');
    expect(feedbackBody(d)).toBe(
      'Loại: Lỗi phát âm\nUnit: a1-03\nNơi góp ý: Unit a1-03, phần Tổng kết\nPhiên bản app: 0.9.0\n\nTừ «молоко́» đọc sai trọng âm & nhanh quá?',
    );
    expect(feedbackTitle({ ...d, unitId: undefined, kind: 'idea' })).toBe('[Góp ý] Đề xuất');
  });
  it('mailto: mã hoá đúng, giải mã lại được', () => {
    const u = mailtoUrl('gop.y+nga@example.org', d);
    expect(u.startsWith('mailto:gop.y%2Bnga@example.org?subject=')).toBe(true);
    const q = new URLSearchParams(u.slice(u.indexOf('?') + 1));
    expect(q.get('subject')).toBe(feedbackTitle(d));
    expect(q.get('body')).toBe(feedbackBody(d));
  });
  it('Issue GitHub: trang tạo Issue của đúng repo, nội dung điền sẵn', () => {
    const u = new URL(githubIssueUrl('vuthuan4363-ctrl/hoc-tieng-Nga', d));
    expect(u.origin + u.pathname).toBe(
      'https://github.com/vuthuan4363-ctrl/hoc-tieng-Nga/issues/new',
    );
    expect(u.searchParams.get('title')).toBe(feedbackTitle(d));
    expect(u.searchParams.get('body')).toBe(feedbackBody(d));
  });
});
