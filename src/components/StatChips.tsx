import { Flame, Star } from 'lucide-preact';
import { useProgressVersion, useStore } from '../lib/store';
import { loadStreak } from '../lib/motivationStore';
import { useAsync } from '../lib/useAsync';
import s from './StatChips.module.css';

/** Chip chuỗi ngày học và tổng XP trên thanh trên. */
export function StatChips() {
  const store = useStore();
  const v = useProgressVersion();
  const st = useAsync(async () => {
    const activity = await store.listActivity();
    return { activity, ...(await loadStreak(store, activity)) };
  }, [v]);
  if (st.status !== 'ok') return null;
  const { streak, activity } = st.data;
  const xp = activity.reduce((a, d) => a + d.xp, 0);
  return (
    <div class={s.chips}>
      <span class={s.chip} title="Chuỗi ngày học">
        <Flame size={18} class={s.flame} aria-hidden="true" />
        <span class="visually-hidden">Chuỗi ngày học: </span>
        {streak.days}
      </span>
      <span class={s.chip} title="Điểm kinh nghiệm (XP)">
        <Star size={18} class={s.star} aria-hidden="true" />
        <span class="visually-hidden">Điểm kinh nghiệm: </span>
        {xp.toLocaleString('vi-VN')}
      </span>
    </div>
  );
}
