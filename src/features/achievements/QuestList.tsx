/** Danh sách 3 nhiệm vụ hôm nay, có thanh tiến độ; dùng ở trang chủ và trang Thành tích. */
import { Check } from 'lucide-preact';
import { ProgressBar } from '../../components/ui';
import { XP } from '../../lib/activity';
import { questProgress, type QuestDay } from '../../lib/motivation';
import type { DayActivity } from '../../lib/storage/types';
import s from './Achievements.module.css';

export function QuestList({ quests, today }: { quests: QuestDay; today: DayActivity | undefined }) {
  return (
    <ul class={s.quests}>
      {quests.quests.map((q) => {
        const cur = questProgress(q, today);
        const done = cur >= q.target;
        return (
          <li key={q.kind} class={done ? s.questDone : s.quest}>
            <span class={s.questMark} aria-hidden="true">
              {done && <Check size={18} />}
            </span>
            <span class={s.questBody}>
              <span class={s.questLabel}>
                {q.label}
                {done && <span class="visually-hidden"> (đã xong)</span>}
              </span>
              <ProgressBar
                value={cur / q.target}
                label={`${q.label}: ${cur}/${q.target}`}
                tone={done ? 'ok' : 'pri'}
              />
            </span>
            <span class={s.questXp}>
              {cur}/{q.target}
              <small>+{XP.quest} XP</small>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
