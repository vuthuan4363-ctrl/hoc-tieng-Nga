/**
 * Trang Thành tích (UX2-4): nhiệm vụ hôm nay, chuỗi ngày và ngày đóng băng dự trữ, huy hiệu.
 * Mọi số liệu tính trên máy người học; không có bảng xếp hạng.
 */
import { useState } from 'preact/hooks';
import { BadgeArt } from '../../components/BadgeArt';
import { Button, Card, CardTitle, ErrorState, Loading, ProgressBar } from '../../components/ui';
import { dayKey, XP } from '../../lib/activity';
import {
  BADGES,
  FREEZE_MAX,
  FREEZE_PRICE_XP,
  badgeDone,
  badgeRemaining,
  buyFreeze,
} from '../../lib/motivation';
import { META_FREEZE } from '../../lib/motivationStore';
import { notifyProgress, useProgressVersion, useSettings, useStore } from '../../lib/store';
import { useAsync } from '../../lib/useAsync';
import p from '../pages.module.css';
import { loadAchievements, viDate } from './data';
import { QuestList } from './QuestList';
import s from './Achievements.module.css';

export default function AchievementsPage() {
  const store = useStore();
  const settings = useSettings();
  const v = useProgressVersion();
  const st = useAsync(() => loadAchievements(store, settings), [v, settings.dailyGoalMin]);
  const [msg, setMsg] = useState('');
  if (st.status === 'loading') return <Loading />;
  if (st.status === 'error') return <ErrorState onRetry={st.reload} />;
  const { quests, today, streak, bestStreak, freeze, xp, stats, badges } = st.data;
  const balance = Math.max(0, xp - freeze.spentXp);
  const full = freeze.owned.length >= FREEZE_MAX;
  const poor = balance < FREEZE_PRICE_XP;
  const got = BADGES.filter((b) => badges.earned[b.id]).length;

  const buy = async () => {
    const r = buyFreeze(freeze, xp, dayKey(new Date()));
    if (!r.ok) {
      setMsg(r.reason === 'max' ? 'Bạn đã có đủ 2 ngày dự trữ.' : 'Chưa đủ XP để đổi.');
      return;
    }
    await store.setMeta(META_FREEZE, r.state);
    setMsg(`Đã đổi ${FREEZE_PRICE_XP} XP lấy 1 ngày đóng băng dự trữ.`);
    notifyProgress();
  };

  return (
    <section class="stack">
      <div class={p.pageHead}>
        <h1>Thành tích</h1>
        <p class={p.lead}>
          Nhiệm vụ, chuỗi ngày và huy hiệu đều tính trên máy này, có trong file sao lưu. Không có
          bảng xếp hạng.
        </p>
      </div>

      <Card aria-labelledby="quests-h">
        <CardTitle id="quests-h">Nhiệm vụ hôm nay</CardTitle>
        <QuestList quests={quests} today={today} />
        <p class={p.sub}>
          Mỗi nhiệm vụ xong được +{XP.quest} XP. Nhiệm vụ chỉ dùng bài bạn đã mở; bỏ qua cũng không
          mất gì, ngày mai có nhiệm vụ mới.
        </p>
      </Card>

      <Card aria-labelledby="streak-h">
        <CardTitle id="streak-h">Chuỗi ngày học</CardTitle>
        <div class={p.stats}>
          <div class={p.stat}>
            <span class={p.statValue}>{streak.days}</span>
            <span class={p.statLabel}>ngày liên tiếp (dài nhất: {bestStreak})</span>
          </div>
          <div class={p.stat}>
            <span class={p.statValue}>
              {freeze.owned.length}/{FREEZE_MAX}
            </span>
            <span class={p.statLabel}>ngày đóng băng dự trữ</span>
          </div>
          <div class={p.stat}>
            <span class={p.statValue}>{balance.toLocaleString('vi-VN')}</span>
            <span class={p.statLabel}>XP có thể đổi</span>
          </div>
        </div>
        <ul class={s.rules}>
          <li>Mỗi tuần (thứ Hai đến Chủ nhật) được bỏ lỡ 1 ngày miễn phí mà chuỗi không đứt.</li>
          <li>
            Ngày dự trữ: {FREEZE_PRICE_XP} XP một ngày, giữ tối đa {FREEZE_MAX} ngày. Tự dùng khi
            bạn bỏ lỡ thêm một ngày trong tuần đã dùng ngày miễn phí, và chỉ cho ngày bỏ lỡ sau lúc
            đổi.
          </li>
          <li>Đổi XP không làm giảm tổng XP ở thanh trên; chỉ trừ vào số XP có thể đổi.</li>
        </ul>
        {streak.frozen.length > 0 && (
          <p class={p.sub}>
            Ngày được đóng băng trong chuỗi hiện tại: {streak.frozen.map(viDate).join(', ')}.
          </p>
        )}
        <div class="row">
          <Button variant="secondary" onClick={() => void buy()} disabled={full || poor}>
            Đổi {FREEZE_PRICE_XP} XP lấy 1 ngày dự trữ
          </Button>
          {(full || poor) && (
            <span class={p.sub}>
              {full
                ? 'Đã có đủ 2 ngày dự trữ.'
                : `Cần thêm ${(FREEZE_PRICE_XP - balance).toLocaleString('vi-VN')} XP.`}
            </span>
          )}
        </div>
        <p role="status" class={p.sub}>
          {msg}
        </p>
      </Card>

      <Card aria-labelledby="badges-h">
        <CardTitle id="badges-h">
          Huy hiệu ({got}/{BADGES.length})
        </CardTitle>
        <ul class={s.badges}>
          {BADGES.map((b) => {
            const day = badges.earned[b.id];
            const [cur, goal] = b.progress(stats);
            const done = !!day || badgeDone(b, stats);
            return (
              <li key={b.id} class={done ? s.badgeDone : s.badge}>
                <BadgeArt icon={b.icon} earned={done} />
                <div class={s.badgeBody}>
                  <strong>{b.label}</strong>
                  {done ? (
                    <span class={p.sub}>{day ? `Đạt ngày ${viDate(day)}` : 'Đã đạt'}</span>
                  ) : (
                    <>
                      <span class={p.sub}>{badgeRemaining(b, stats)}</span>
                      <ProgressBar
                        value={goal ? Math.min(1, cur / goal) : 0}
                        label={`${b.label}: ${Math.min(cur, goal)}/${goal}`}
                      />
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </Card>
    </section>
  );
}
