/**
 * Lộ trình cá nhân trên trang «Lộ trình» (CLAUDE.md mục 15.4–15.5): mục tiêu, các mốc,
 * chặng theo tuần/tháng, bài kiểm tra cuối tuần, gợi ý điều chỉnh, nút Tạm nghỉ.
 */
import { CalendarClock, Flag, PauseCircle, Target } from 'lucide-preact';
import { useEffect, useState } from 'preact/hooks';
import type { Catalog } from '../../../content/schema';
import { href } from '../../app/router';
import { Badge, Button, Card, LinkButton, Note, Segmented } from '../../components/ui';
import {
  applyGoal,
  applyOption,
  applyPause,
  autoReviewWeeks,
  checkpointKey,
  latestSuggestions,
  type CheckpointResult,
  type PlanData,
} from '../../lib/plan-state';
import { addDays, formatVi } from '../../lib/planner/dates';
import { deadlineOf, describeOption, targetLevel } from '../../lib/planner/engine';
import type { Goal, Pause, Plan, PlanSuggestion, PlanWeek } from '../../lib/planner/types';
import { useStore } from '../../lib/store';
import { LV, PRIORITIES } from './labels';
import p from '../pages.module.css';
import s from './Plan.module.css';

export function currentWeek(plan: Plan, today: string): PlanWeek | undefined {
  return plan.weeks.find((w) => w.start <= today && today <= w.end);
}

function unitTitle(catalog: Catalog, id: string): string {
  for (const L of catalog.levels) {
    const u = L.units.find((x) => x.id === id);
    if (u) return `${L.id.toUpperCase()}·${u.order} ${u.titleRu}`;
  }
  return id;
}

export function goalSummary(goal: Goal): string {
  const to = targetLevel(goal);
  const prio = PRIORITIES.find(([v]) => v === goal.priority)?.[1] ?? '';
  return `${LV(goal.fromLevel)} → ${LV(to)} · ${goal.budget.daysPerWeek} ngày/tuần × ${goal.budget.minutesPerDay} phút · ${prio.toLowerCase()}`;
}

export function PlanPanel({ data, onChanged }: { data: PlanData; onChanged: () => void }) {
  const [view, setView] = useState<'week' | 'month'>('week');
  const [allWeeks, setAllWeeks] = useState(false);
  const [pausing, setPausing] = useState(false);
  const [fresh, setFresh] = useState<PlanSuggestion[] | null>(null);
  const [checkpoints, setCheckpoints] = useState<Record<number, CheckpointResult>>({});
  const store = useStore();
  const { state, catalog, ctx } = data;
  const plan = state.plan;
  const goal = state.goal;

  // Rà soát các tuần đã qua mỗi lần mở trang (15.5).
  useEffect(() => {
    void autoReviewWeeks().then((sug) => {
      if (sug.length) setFresh(sug);
      if (sug.length) onChanged();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!plan) return;
    void Promise.all(
      plan.weeks.map(
        async (w) =>
          [
            w.index,
            await store.getMeta<CheckpointResult>(checkpointKey(plan.id, w.index)),
          ] as const,
      ),
    ).then((xs) =>
      setCheckpoints(
        Object.fromEntries(xs.filter(([, r]) => r)) as Record<number, CheckpointResult>,
      ),
    );
    // Chỉ tải lại khi lộ trình đổi (id/revision); `store` là singleton.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plan?.id, plan?.revision]);

  if (!goal || !plan)
    return (
      <Card>
        <div class="stack" style={{ gap: 'var(--sp-3)' }}>
          <h2>Lộ trình cá nhân</h2>
          <p>
            Cho biết mục tiêu, thời hạn và thời gian bạn có — web sẽ chia thành chặng theo tuần,
            ghép sẵn buổi học mỗi ngày và tự điều chỉnh khi bạn học nhanh hơn hay chậm hơn.
          </p>
          <div class={s.actions}>
            <LinkButton variant="primary" href={href('/start')}>
              Lập lộ trình
            </LinkButton>
            <LinkButton variant="secondary" href={href('/placement')}>
              Làm bài test xếp lớp
            </LinkButton>
          </div>
        </div>
      </Card>
    );

  const today = ctx.today;
  const cur = currentWeek(plan, today);
  const suggestions = fresh ?? latestSuggestions(state);
  const applySuggestion = async (sg: PlanSuggestion) => {
    const g: Goal =
      sg.kind === 'shorten-deadline'
        ? { ...goal, deadline: { kind: 'date', date: sg.deadline } }
        : sg.kind === 'raise-target'
          ? { ...goal, target: { kind: 'level', level: sg.level } }
          : applyOption(goal, sg);
    try {
      await applyGoal(g, data);
      setFresh([]);
      onChanged();
    } catch {
      /* phương án không còn khả thi với dữ liệu mới: để người học tự chỉnh ở trang Mục tiêu */
    }
  };

  return (
    <div class="stack">
      <Card>
        <div class="stack" style={{ gap: 'var(--sp-3)' }}>
          <h2>
            <Target size={22} aria-hidden="true" /> Mục tiêu của bạn
          </h2>
          <p>
            <strong>{goalSummary(goal)}</strong>
          </p>
          <p class={p.sub}>
            Hạn: {formatVi(deadlineOf(goal))} · lộ trình {plan.weeks.length} tuần, từ{' '}
            {formatVi(plan.start, false)} tới {formatVi(plan.end, false)} · số giờ là ước tính
          </p>
          <div class={s.actions}>
            <LinkButton small variant="secondary" href={href('/goal')}>
              Đổi mục tiêu
            </LinkButton>
            <Button
              small
              variant="secondary"
              onClick={() => setPausing((x) => !x)}
              aria-expanded={pausing}
            >
              <PauseCircle size={18} aria-hidden="true" /> Tạm nghỉ
            </Button>
            <LinkButton small variant="ghost" href={href('/placement')}>
              Làm lại test xếp lớp
            </LinkButton>
          </div>
          {pausing && (
            <PauseForm
              today={today}
              onCancel={() => setPausing(false)}
              onSave={async (pz) => {
                await applyPause(pz, data);
                setPausing(false);
                onChanged();
              }}
            />
          )}
        </div>
      </Card>

      {suggestions.length > 0 && (
        <Note tone="info" title="Gợi ý điều chỉnh sau tuần vừa qua">
          <div class="stack" style={{ gap: 'var(--sp-2)' }}>
            {suggestions.map((sg, i) => (
              <Button key={i} small variant="secondary" onClick={() => void applySuggestion(sg)}>
                {describeOption(sg, goal)}
              </Button>
            ))}
          </div>
        </Note>
      )}

      <Card>
        <h2>
          <Flag size={22} aria-hidden="true" /> Các mốc
        </h2>
        <ol class={s.timeline}>
          {plan.milestones.map((m, i) => (
            <li key={i}>
              <span class={`${s.mileDot} ${m.date < today ? s.mileDone : ''}`} aria-hidden="true" />
              <span>
                <strong>{formatVi(m.date)}</strong> — {m.label}
              </span>
            </li>
          ))}
        </ol>
      </Card>

      <Card>
        <div class="stack" style={{ gap: 'var(--sp-3)' }}>
          <h2>
            <CalendarClock size={22} aria-hidden="true" /> Chặng học
          </h2>
          <Segmented
            label="Xem theo"
            options={[
              { value: 'week', label: 'Theo tuần' },
              { value: 'month', label: 'Theo tháng' },
            ]}
            value={view}
            onChange={setView}
            columns={2}
          />
          {view === 'week' ? (
            <>
              <ol class={s.weeks}>
                {visibleWeeks(plan.weeks, cur?.index ?? 0, allWeeks).map((w) => {
                  const now = cur?.index === w.index;
                  const past = w.end < today;
                  const cp = checkpoints[w.index];
                  return (
                    <li
                      key={w.index}
                      class={`${s.week} ${now ? s.weekNow : ''} ${past ? s.weekPast : ''}`}
                      aria-current={now ? 'step' : undefined}
                    >
                      <div class={s.weekHead}>
                        <span>
                          Tuần {w.index + 1} · {formatVi(w.start, false)} – {formatVi(w.end, false)}
                          {now && ' · tuần này'}
                        </span>
                        <span>
                          {w.paused ? (
                            <Badge>Tạm nghỉ</Badge>
                          ) : (
                            <>
                              {LV(w.level)} · ~{w.plannedMinutes} phút
                            </>
                          )}
                        </span>
                      </div>
                      {!w.paused && (
                        <>
                          <p class={p.sub}>
                            {w.units.length
                              ? w.units.map((u) => unitTitle(catalog, u)).join(' · ')
                              : 'Ôn tập và luyện kỹ năng'}
                            {w.vocabTarget > 0 && ` · ~${Math.round(w.vocabTarget)} từ mới`}
                            {w.carriedOver.minutes > 0 &&
                              ` · dồn từ tuần trước ${w.carriedOver.minutes} phút`}
                          </p>
                          {w.contentMissing && (
                            <p class={p.sub}>Nội dung cấp này đang được bổ sung.</p>
                          )}
                          {(now || past) && (
                            <p class={p.sub}>
                              {cp ? (
                                `Kiểm tra cuối tuần: ${cp.percent}%`
                              ) : (
                                <a href={href('/checkpoint', { week: String(w.index) })}>
                                  Làm bài kiểm tra cuối tuần (5 phút)
                                </a>
                              )}
                            </p>
                          )}
                        </>
                      )}
                    </li>
                  );
                })}
              </ol>
              {plan.weeks.length > WEEK_WINDOW && (
                <Button
                  variant="ghost"
                  onClick={() => setAllWeeks((v) => !v)}
                  aria-expanded={allWeeks}
                >
                  {allWeeks ? 'Thu gọn' : `Hiện tất cả ${plan.weeks.length} tuần`}
                </Button>
              )}
            </>
          ) : (
            <MonthView plan={plan} today={today} />
          )}
        </div>
      </Card>
    </div>
  );
}

/** Mặc định chỉ hiện tuần trước, tuần này và vài tuần tới để danh sách không dài vô tận. */
const WEEK_WINDOW = 8;
export function visibleWeeks(weeks: PlanWeek[], current: number, all: boolean): PlanWeek[] {
  if (all || weeks.length <= WEEK_WINDOW) return weeks;
  const from = Math.max(0, Math.min(current - 1, weeks.length - WEEK_WINDOW));
  return weeks.slice(from, from + WEEK_WINDOW);
}

function MonthView({ plan, today }: { plan: Plan; today: string }) {
  const months = new Map<string, PlanWeek[]>();
  for (const w of plan.weeks) {
    const k = w.start.slice(0, 7);
    months.set(k, [...(months.get(k) ?? []), w]);
  }
  return (
    <ol class={s.weeks}>
      {[...months].map(([k, ws]) => {
        const [y, m] = k.split('-');
        const now = today.slice(0, 7) === k;
        const min = ws.reduce((n, w) => n + (w.paused ? 0 : w.plannedMinutes), 0);
        const units = [...new Set(ws.flatMap((w) => w.units))];
        const levels = [...new Set(ws.filter((w) => !w.paused).map((w) => LV(w.level)))];
        return (
          <li key={k} class={`${s.week} ${now ? s.weekNow : ''}`}>
            <div class={s.weekHead}>
              <span>
                Tháng {Number(m)}/{y}
              </span>
              <span>~{Math.round(min / 60)} giờ</span>
            </div>
            <p class={p.sub}>
              {ws.length} tuần · {levels.join(', ') || 'tạm nghỉ'} · {units.length} Unit
            </p>
          </li>
        );
      })}
    </ol>
  );
}

function PauseForm({
  today,
  onSave,
  onCancel,
}: {
  today: string;
  onSave: (p: Pause) => Promise<void>;
  onCancel: () => void;
}) {
  const [from, setFrom] = useState(today);
  const [to, setTo] = useState(addDays(today, 6));
  const [reason, setReason] = useState<Pause['reason']>('travel');
  const valid = from >= today && to >= from;
  return (
    <form
      class="stack"
      style={{ gap: 'var(--sp-3)' }}
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) void onSave({ from, to, reason });
      }}
    >
      <p>
        Trong thời gian nghỉ không có buổi học; phần còn lại của lộ trình được dời ra sau, không bị
        phạt.
      </p>
      <div class={s.dateRow}>
        <label class={p.field}>
          <span class={p.fieldLabel}>Từ ngày</span>
          <input
            class={p.input}
            type="date"
            min={today}
            value={from}
            onChange={(e) => setFrom((e.target as HTMLInputElement).value)}
          />
        </label>
        <label class={p.field}>
          <span class={p.fieldLabel}>Đến hết ngày</span>
          <input
            class={p.input}
            type="date"
            min={from}
            value={to}
            onChange={(e) => setTo((e.target as HTMLInputElement).value)}
          />
        </label>
      </div>
      <Segmented
        label="Lý do"
        options={[
          { value: 'travel', label: 'Đi xa' },
          { value: 'exams', label: 'Thi cử' },
          { value: 'other', label: 'Khác' },
        ]}
        value={reason}
        onChange={setReason}
        columns={3}
      />
      <div class={s.actions}>
        <Button type="submit" variant="primary" disabled={!valid}>
          Tạm nghỉ và dời lộ trình
        </Button>
        <Button variant="ghost" onClick={onCancel}>
          Huỷ
        </Button>
      </div>
    </form>
  );
}
