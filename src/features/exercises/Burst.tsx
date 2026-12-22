import s from './Exercise.module.css';

const COLORS = ['var(--gold)', 'var(--red)', 'var(--pri)', 'var(--ok)'];

/**
 * Chùm chấm toả ra quanh biểu tượng khi hoàn thành bài đạt yêu cầu. Chỉ để trang trí (aria-hidden);
 * ẩn hẳn khi người dùng bật «giảm chuyển động» (CSS trong Exercise.module.css).
 */
export function Burst() {
  return (
    <span class={s.burst} aria-hidden="true">
      {Array.from({ length: 10 }, (_, i) => (
        <span
          key={i}
          style={
            { '--a': `${i * 36}deg`, background: COLORS[i % COLORS.length] } as Record<
              string,
              string
            >
          }
        />
      ))}
    </span>
  );
}
