/** Tính dải nhìn thấy của hình minh hoạ 400 × 320 trong một khung bất kỳ (xem Illustration.tsx). */

export const ART_W = 400;
export const ART_H = 320;
/** Vùng chính mặc định khi hình chưa khai báo: dải giữa. */
export const DEFAULT_FOCUS: readonly [number, number] = [90, 230];

/**
 * Dải dọc [y, y + h] nhìn thấy được khi hình (phủ kín khung theo chiều ngang) nằm trong khung boxW × boxH px.
 * Dải được dời sao cho vùng chính [f0, f1] nằm giữa nếu được, và không lộ ra ngoài hình.
 * Khung cao hơn tỉ lệ 400 × 320 thì thấy trọn chiều cao (hai bên bị cắt).
 */
export function visibleBand(
  boxW: number,
  boxH: number,
  focus: readonly [number, number],
): { y: number; h: number } {
  if (boxW <= 0 || boxH <= 0) return { y: 0, h: ART_H };
  const h = Math.min(ART_H, (ART_W * boxH) / boxW);
  const mid = (focus[0] + focus[1]) / 2;
  const y = Math.max(0, Math.min(ART_H - h, mid - h / 2));
  return { y, h };
}
