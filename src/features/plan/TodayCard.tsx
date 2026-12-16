/**
 * «Hôm nay học gì» (CLAUDE.md mục 15.4): buổi học ghép vừa khít số phút đã chọn,
 * ôn tập đến hạn luôn trước bài mới, một nút Bắt đầu. Chưa có lộ trình thì mời lập lộ trình.
 */
import { BookOpen, ClipboardCheck, Dumbbell, Gamepad2, Repeat, Sparkles } from 'lucide-preact';
import { href } from '../../app/router';
import { Card, CardTitle, LinkButton } from '../../components/ui';
import { sessionContext, type PlanData } from '../../lib/plan-state';
import { planner } from '../../lib/planner/engine';
import type { DailySession, PlanSkill, SessionBlock } from '../../lib/planner/types';
import { PART_LABELS } from '../lessons/parts';
import { currentWeek } from './PlanPanel';
import s from './Plan.module.css';

const SKILL_PART: Record<PlanSkill, string> = {
  vocab: 'practice',
  grammar: 'practice',
  reading: 'practice',
  listening: 'listening',
  speaking: 'speaking',
  writing: 'writing',
};
const SKILL_VI: Record<PlanSkill, string> = {
  vocab: 'từ vựng',
  grammar: 'ngữ pháp',
  reading: 'đọc',
  listening: 'nghe',
  speaking: 'nói',
  writing: 'viết',
};

export function blockLink(b: SessionBlock, data: PlanData, currentUnit: string | null): string {
  switch (b.kind) {
    case 'review':
      return href('/review');
    case 'new-unit':
      return href(`/unit/${b.ref?.unitId}/${b.ref?.part ?? 'goals'}`);
    case 'skill':
      return currentUnit
        ? href(`/unit/${currentUnit}/${SKILL_PART[b.skill ?? 'vocab']}`)
        : href('/review');
    case 'game':
      return href('/games');
    case 'checkpoint': {
      const w = data.state.plan ? currentWeek(data.state.plan, data.ctx.today) : undefined;
      return w ? href('/checkpoint', { week: String(w.index) }) : href('/path');
    }
    case 'mock-exam':
      return href('/path');
  }
}

function blockText(b: SessionBlock): { icon: typeof Repeat; title: string } {
  switch (b.kind) {
    case 'review':
      return { icon: Repeat, title: 'Ôn tập đến hạn' };
    case 'new-unit':
      return {
        icon: BookOpen,
        title: `Bài mới: ${b.ref?.unitId?.toUpperCase()} — ${PART_LABELS[b.ref?.part ?? 'goals'].replace(/^\d+\. /, '')}`,
      };
    case 'skill':
      return { icon: Dumbbell, title: `Luyện ${SKILL_VI[b.skill ?? 'vocab']}` };
    case 'game':
      return { icon: Gamepad2, title: 'Trò chơi củng cố' };
    case 'checkpoint':
      return { icon: ClipboardCheck, title: 'Kiểm tra cuối tuần' };
    case 'mock-exam':
      return { icon: Sparkles, title: 'Thi thử' };
  }
}

export function todaySession(
  data: PlanData,
  extra: { dueCards: number; openMistakes: number; minutesDoneToday: number },
): DailySession | null {
  const { plan, goal } = data.state;
  if (!plan || !goal) return null;
  return planner.buildDailySession(plan, goal, data.ctx.today, sessionContext(data, extra));
}

export function TodayCard({ data, session }: { data: PlanData; session: DailySession | null }) {
  if (!data.state.goal)
    return (
      <Card>
        <CardTitle>Lập lộ trình riêng cho bạn</CardTitle>
        <p>
          Trả lời 2 câu hỏi ngắn, làm bài test xếp lớp khoảng 10 phút và chọn mục tiêu — web sẽ xếp
          sẵn bài cho từng ngày.
        </p>
        <div class={s.actions} style={{ marginTop: 'var(--sp-3)' }}>
          <LinkButton variant="primary" href={href('/start')}>
            Bắt đầu
          </LinkButton>
        </div>
      </Card>
    );
  const cur = sessionContext(data, { dueCards: 0, openMistakes: 0, minutesDoneToday: 0 }).current;
  if (!session || !session.blocks.length)
    return (
      <Card>
        <CardTitle>Hôm nay học gì</CardTitle>
        <p>
          Hôm nay không có buổi học trong lộ trình (ngày nghỉ hoặc tạm nghỉ). Nghỉ ngơi cũng là học!
        </p>
      </Card>
    );
  const first = session.blocks[0]!;
  return (
    <Card>
      <CardTitle>Hôm nay học gì · {session.minutes} phút</CardTitle>
      <ol class={s.blocks}>
        {session.blocks.map((b, i) => {
          const t = blockText(b);
          const Icon = t.icon;
          return (
            <li key={i} class={s.block}>
              <span class={s.blockIcon} aria-hidden="true">
                <Icon size={20} />
              </span>
              <a href={blockLink(b, data, cur?.unitId ?? null)}>{t.title}</a>
              <span class={s.blockMin}>{b.minutes} phút</span>
            </li>
          );
        })}
      </ol>
      <div class={s.actions} style={{ marginTop: 'var(--sp-3)' }}>
        <LinkButton variant="primary" big href={blockLink(first, data, cur?.unitId ?? null)}>
          Bắt đầu
        </LinkButton>
      </div>
    </Card>
  );
}
