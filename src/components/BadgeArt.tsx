/**
 * Hình huy hiệu tự vẽ bằng SVG (không tải ảnh ngoài): huy chương tròn có dải ruy băng, biểu tượng
 * theo loại cột mốc. Chưa đạt thì vẽ nét xám, không tô màu.
 */
import type { BadgeIcon } from '../lib/motivation';
import s from './BadgeArt.module.css';

const GLYPH: Record<BadgeIcon, preact.JSX.Element> = {
  // Quyển sách mở.
  unit: <path d="M18 23c4-2 8-2 10 0v14c-2-2-6-2-10 0zM38 23c-4-2-8-2-10 0v14c2-2 6-2 10 0z" />,
  // Lá cờ trên đỉnh.
  level: <path d="M22 38V20m0 0h13l-3 4 3 4H22" />,
  // Thẻ từ chồng lên nhau, chữ Я.
  words: (
    <>
      <rect x="18" y="20" width="16" height="18" rx="2" />
      <path d="M22 18h14a2 2 0 0 1 2 2v14" />
      <path d="M29 34V24h-3a2.5 2.5 0 0 0 0 5h3m-3 0-3 5" />
    </>
  ),
  // Ngọn lửa.
  streak: <path d="M28 18c1 5 7 7 7 13a7 7 0 0 1-14 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4 1-7 2-10z" />,
  // Tờ bài thi có dấu tích.
  exam: (
    <>
      <path d="M20 18h11l5 5v15H20z" />
      <path d="m23.5 30 3 3 6-6" />
    </>
  ),
  // Hai mũi tên vòng (ôn tập).
  reviews: (
    <>
      <path d="M20 27a8 8 0 0 1 14-5m2 6a8 8 0 0 1-14 5" />
      <path d="m34 17 0 5h-5M22 38v-5h5" />
    </>
  ),
};

export function BadgeArt({ icon, earned }: { icon: BadgeIcon; earned: boolean }) {
  return (
    <svg
      class={earned ? s.earned : s.locked}
      viewBox="0 0 56 64"
      width="56"
      height="64"
      aria-hidden="true"
      focusable="false"
    >
      <path class={s.ribbon} d="M17 44 12 62l8-4 5 6 3-16zM39 44l5 18-8-4-5 6-3-16z" />
      <circle class={s.disc} cx="28" cy="28" r="22" />
      <circle class={s.ring} cx="28" cy="28" r="17.5" />
      <g class={s.glyph}>{GLYPH[icon]}</g>
    </svg>
  );
}
