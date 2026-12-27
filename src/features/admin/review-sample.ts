/** Logic thuần của chế độ «Duyệt mẫu» (#/admin/review; PLAN-B1 mục 8.3): lưu kết quả, thống kê khối. */
import type { ReviewSampleFile } from '../../../content/schema';

/** Bốn loại lỗi người duyệt đánh dấu. Ba loại đầu (ngữ pháp, trọng âm, dịch sai nghĩa) là lỗi nặng. */
export const SAMPLE_CHECKS = [
  { key: 'grammar', label: 'Sai ngữ pháp', serious: true },
  { key: 'natural', label: 'Không tự nhiên', serious: false },
  { key: 'stress', label: 'Sai trọng âm', serious: true },
  { key: 'translation', label: 'Bản dịch sai nghĩa', serious: true },
] as const;
export type SampleCheckKey = (typeof SAMPLE_CHECKS)[number]['key'];

/** Kết quả đọc một câu trong mẫu. `errors` rỗng = câu đúng. */
export interface SampleResult {
  id: string;
  block: string;
  ru: string;
  source: string;
  errors: SampleCheckKey[];
  note: string;
  reviewer: string;
  at: number;
}

/** Khoá lưu trong meta của ProgressStore (đi theo file sao lưu). */
export const SAMPLE_META_KEY = 'reviewSample';

export const isSerious = (r: SampleResult) =>
  r.errors.some((e) => SAMPLE_CHECKS.find((c) => c.key === e)?.serious);

export interface BlockStat {
  id: string;
  title: string;
  sampled: number;
  done: number;
  serious: number;
  minor: number;
  /** Lỗi nặng trên 100 câu đã đọc (null khi chưa đọc câu nào). */
  per100: number | null;
  /** pending: chưa đọc hết mẫu; pass: dưới ngưỡng; full-review: vượt ngưỡng, phải duyệt toàn bộ khối. */
  verdict: 'pending' | 'pass' | 'full-review';
}

export function blockStats(
  sample: ReviewSampleFile,
  results: Record<string, SampleResult>,
): BlockStat[] {
  return sample.blocks.map((b) => {
    const items = sample.items.filter((i) => i.block === b.id);
    const done = items.map((i) => results[i.id]).filter((r): r is SampleResult => !!r);
    const serious = done.filter(isSerious).length;
    const minor = done.filter((r) => r.errors.length && !isSerious(r)).length;
    const per100 = done.length ? (serious * 100) / done.length : null;
    // Vượt ngưỡng ngay cả khi chưa đọc hết: số lỗi đã thấy đủ để biết phải duyệt toàn bộ.
    const overAll = (serious * 100) / Math.max(items.length, 1) >= sample.maxSeriousPer100;
    const verdict =
      overAll ||
      (done.length === items.length && per100 !== null && per100 >= sample.maxSeriousPer100)
        ? 'full-review'
        : done.length === items.length && items.length > 0
          ? 'pass'
          : 'pending';
    return {
      id: b.id,
      title: b.title,
      sampled: items.length,
      done: done.length,
      serious,
      minor,
      per100,
      verdict,
    };
  });
}
