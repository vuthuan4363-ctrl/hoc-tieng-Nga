/**
 * Góp ý (DECISIONS mục 61): tạo link mailto: hoặc trang tạo Issue GitHub với nội dung điền sẵn. Không máy chủ riêng,
 * app không tự gửi gì: người học tự bấm gửi trong ứng dụng email hoặc trên GitHub.
 */
export const FEEDBACK_KINDS = [
  ['content', 'Lỗi nội dung'],
  ['audio', 'Lỗi phát âm'],
  ['idea', 'Đề xuất'],
  ['other', 'Khác'],
] as const;
export type FeedbackKind = (typeof FEEDBACK_KINDS)[number][0];

export const FEEDBACK_MAX = 1500;

export interface FeedbackDraft {
  kind: FeedbackKind;
  text: string;
  /** Mã Unit (nếu góp ý từ một Unit), ví dụ «a1-03». */
  unitId?: string;
  /** Nơi góp ý, ví dụ «Unit, phần Tổng kết» hoặc «trang Thêm». */
  where: string;
  version: string;
}

const kindLabel = (k: FeedbackKind) => FEEDBACK_KINDS.find(([v]) => v === k)![1];

export function feedbackTitle(d: FeedbackDraft): string {
  return `[Góp ý] ${kindLabel(d.kind)}${d.unitId ? ` · ${d.unitId}` : ''}`;
}

export function feedbackBody(d: FeedbackDraft): string {
  return [
    `Loại: ${kindLabel(d.kind)}`,
    ...(d.unitId ? [`Unit: ${d.unitId}`] : []),
    `Nơi góp ý: ${d.where}`,
    `Phiên bản app: ${d.version}`,
    '',
    d.text.trim().slice(0, FEEDBACK_MAX),
  ].join('\n');
}

export function mailtoUrl(email: string, d: FeedbackDraft): string {
  return `mailto:${encodeURIComponent(email).replace('%40', '@')}?subject=${encodeURIComponent(
    feedbackTitle(d),
  )}&body=${encodeURIComponent(feedbackBody(d))}`;
}

export function githubIssueUrl(repo: string, d: FeedbackDraft): string {
  const q = new URLSearchParams({ title: feedbackTitle(d), body: feedbackBody(d) });
  return `https://github.com/${repo}/issues/new?${q.toString()}`;
}
