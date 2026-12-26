/**
 * Đặt mục tiêu (CLAUDE.md mục 15.2) và kiểm tra tính khả thi trực tiếp (15.3):
 * từ cấp → đến cấp (hoặc kỳ thi ТРКИ), thời hạn, quỹ thời gian, ưu tiên kỹ năng.
 * Chỉ cho tạo lộ trình khi toán học cho thấy hoàn thành được; nếu không, đưa ra 3 phương án.
 */
import { useEffect, useMemo, useState } from 'preact/hooks';
import { LEVELS } from '../../../content/schema/constants';
import type { Level } from '../../../content/schema';
import { href, navigate } from '../../app/router';
import {
  Button,
  Card,
  ErrorState,
  LinkButton,
  Loading,
  Note,
  PageHead,
  Segmented,
} from '../../components/ui';
import {
  applyGoal,
  applyOption,
  loadPlanData,
  suggestedFromLevel,
  type PlanData,
} from '../../lib/plan-state';
import { addDays, formatVi, numVi } from '../../lib/planner/dates';
import {
  MINUTE_OPTIONS,
  deadlineOf,
  describeOption,
  planner,
  targetLevel,
} from '../../lib/planner/engine';
import { PlannerError } from '../../lib/planner/planner';
import type {
  Deadline,
  Goal,
  MinutesPerDay,
  SkillPriority,
  TorflExam,
} from '../../lib/planner/types';
import { useAsync } from '../../lib/useAsync';
import { EXAMS, LV, PRIORITIES } from './labels';
import p from '../pages.module.css';
import s from './Plan.module.css';
import { goalEvent, track } from '../../lib/analytics';

type MonthsOpt = 1 | 2 | 3 | 4 | 5 | 6 | 12;
const MONTHS: MonthsOpt[] = [1, 2, 3, 4, 5, 6, 12];

function defaultGoal(data: PlanData): Goal {
  if (data.state.goal) return data.state.goal;
  const from = suggestedFromLevel(data.state, data.units);
  const next = LEVELS[Math.min(LEVELS.indexOf(from) + 1, LEVELS.length - 1)]!;
  const base: Goal = {
    id: `goal-${Date.now()}`,
    fromLevel: from,
    target: { kind: 'level', level: next === 'a0' ? 'a1' : next },
    deadline: { kind: 'months', months: 6 },
    budget: { daysPerWeek: 5, minutesPerDay: 30, weekdays: [] },
    priority: data.state.profile?.purposes.includes('torfl') ? 'exam' : 'balanced',
    createdAt: Date.now(),
  };
  // Gợi ý mặc định phải khả thi: chọn thời hạn ngắn nhất (từ 3 tháng) đủ giờ với 30 phút/ngày.
  for (const months of MONTHS.filter((m) => m >= 3)) {
    const g: Goal = { ...base, deadline: { kind: 'months', months } };
    if (planner.checkFeasibility(g, data.ctx).feasible) return g;
  }
  // Một năm vẫn chưa đủ: dùng phương án "kéo dài thời hạn" mà bộ lập kế hoạch đề xuất.
  const extend = planner
    .checkFeasibility(base, data.ctx)
    .options.find((o) => o.kind === 'extend-deadline');
  return extend ? applyOption(base, extend) : base;
}

export default function GoalPage() {
  const st = useAsync(() => loadPlanData(), []);
  if (st.status === 'loading') return <Loading />;
  if (st.status === 'error') return <ErrorState onRetry={st.reload} />;
  return <GoalForm data={st.data} />;
}

function GoalForm({ data }: { data: PlanData }) {
  const [goal, setGoal] = useState<Goal>(() => defaultGoal(data));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const editing = !!data.state.goal;
  const report = useMemo(() => planner.checkFeasibility(goal, data.ctx), [goal, data.ctx]);
  useEffect(() => setError(''), [goal]);
  const set = (patch: Partial<Goal>) => setGoal((g) => ({ ...g, ...patch }));
  const to = targetLevel(goal);
  const placement = data.state.profile?.placement;

  const submit = async () => {
    setBusy(true);
    try {
      // Mục tiêu mới (hoặc đổi thời hạn theo tháng) tính từ hôm nay.
      const g = editing && goal === data.state.goal ? goal : { ...goal, createdAt: Date.now() };
      await applyGoal(g, data);
      track('Chọn mục tiêu', goalEvent(g, data.ctx.today));
      navigate('/path');
    } catch (e) {
      setError(
        e instanceof PlannerError ? e.message : 'Không tạo được lộ trình. Vui lòng thử lại.',
      );
      setBusy(false);
    }
  };

  const deadline: Deadline = goal.deadline;
  const minDate = addDays(data.ctx.today, 7);

  return (
    <section class="stack" style={{ maxWidth: 'var(--content-w)', marginInline: 'auto' }}>
      <PageHead
        title={editing ? 'Đổi mục tiêu' : 'Đặt mục tiêu'}
        lead="Lộ trình được tính từ số giờ học ước tính của mỗi cấp. Đổi lúc nào cũng được — tiến độ đã học luôn được giữ."
      />
      <Card>
        <form
          class={s.formGrid}
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <div>
            <p class={s.fieldTitle} id="g-from">
              Từ cấp
            </p>
            <Segmented
              labelId="g-from"
              options={LEVELS.map((l) => ({ value: l, label: LV(l) }))}
              value={goal.fromLevel}
              onChange={(l) => set({ fromLevel: l })}
              columns={7}
            />
            <p class={p.sub}>
              {placement
                ? placement.skipped
                  ? `Bạn tự chọn cấp ${LV(placement.overall.level)}.`
                  : `Theo bài test xếp lớp: ${LV(placement.overall.level)}.`
                : 'Chưa làm bài test xếp lớp.'}{' '}
              <a href={href('/placement')}>{placement ? 'Làm lại test' : 'Làm test'}</a>
            </p>
          </div>

          <div>
            <p class={s.fieldTitle} id="g-kind">
              Mục tiêu
            </p>
            <Segmented
              labelId="g-kind"
              options={[
                { value: 'level', label: 'Đạt cấp' },
                { value: 'exam', label: 'Thi ТРКИ' },
              ]}
              value={goal.target.kind}
              onChange={(k) =>
                set({
                  target:
                    k === 'level'
                      ? { kind: 'level', level: to }
                      : { kind: 'exam', exam: examFor(to) },
                })
              }
              columns={2}
            />
          </div>
          {goal.target.kind === 'level' ? (
            <div>
              <p class={s.fieldTitle} id="g-to">
                Đến cấp
              </p>
              <Segmented
                labelId="g-to"
                options={LEVELS.filter((l) => l !== 'a0').map((l) => ({ value: l, label: LV(l) }))}
                value={goal.target.level}
                onChange={(l) => set({ target: { kind: 'level', level: l } })}
                columns={6}
              />
            </div>
          ) : (
            <div class="stack" style={{ gap: 'var(--sp-3)' }}>
              <div>
                <p class={s.fieldTitle} id="g-exam">
                  Kỳ thi
                </p>
                <Segmented
                  labelId="g-exam"
                  options={EXAMS.map(([v, l]) => ({ value: v, label: <span lang="ru">{l}</span> }))}
                  value={goal.target.exam}
                  onChange={(ex) =>
                    set({
                      target: {
                        kind: 'exam',
                        exam: ex,
                        ...(goal.target.kind === 'exam' && goal.target.examDate
                          ? { examDate: goal.target.examDate }
                          : {}),
                      },
                    })
                  }
                  columns={3}
                />
              </div>
              <label class={p.field}>
                <span class={p.fieldLabel}>Ngày thi (nếu đã biết — dùng làm thời hạn)</span>
                <input
                  class={p.input}
                  type="date"
                  min={minDate}
                  value={goal.target.examDate ?? ''}
                  onChange={(e) => {
                    const v = (e.target as HTMLInputElement).value;
                    if (goal.target.kind !== 'exam') return;
                    set({
                      target: {
                        kind: 'exam',
                        exam: goal.target.exam,
                        ...(v ? { examDate: v } : {}),
                      },
                      ...(v ? { deadline: { kind: 'date', date: v } } : {}),
                    });
                  }}
                />
              </label>
            </div>
          )}

          <div>
            <p class={s.fieldTitle} id="g-deadline">
              Thời hạn
            </p>
            <Segmented
              labelId="g-deadline"
              options={[
                ...MONTHS.map((m) => ({
                  value: String(m),
                  label: m === 12 ? '1 năm' : `${m} tháng`,
                })),
                { value: 'date', label: 'Chọn ngày' },
              ]}
              value={deadline.kind === 'date' ? 'date' : String(deadline.months)}
              onChange={(v) =>
                set({
                  deadline:
                    v === 'date'
                      ? {
                          kind: 'date',
                          date:
                            deadline.kind === 'date' ? deadline.date : addDays(data.ctx.today, 180),
                        }
                      : { kind: 'months', months: Number(v) as MonthsOpt },
                  createdAt: Date.now(),
                })
              }
              columns={4}
            />
            {deadline.kind === 'date' && (
              <label class={p.field} style={{ marginTop: 'var(--sp-2)' }}>
                <span class={p.fieldLabel}>Ngày hoàn thành mục tiêu</span>
                <input
                  class={p.input}
                  type="date"
                  min={minDate}
                  value={deadline.date}
                  onChange={(e) => {
                    const v = (e.target as HTMLInputElement).value;
                    if (v) set({ deadline: { kind: 'date', date: v } });
                  }}
                />
              </label>
            )}
          </div>

          <div>
            <p class={s.fieldTitle} id="g-days">
              Số ngày học mỗi tuần
            </p>
            <Segmented
              labelId="g-days"
              options={[1, 2, 3, 4, 5, 6, 7].map((d) => ({ value: d, label: String(d) }))}
              value={goal.budget.daysPerWeek}
              onChange={(d) => set({ budget: { ...goal.budget, daysPerWeek: d } })}
              columns={7}
            />
          </div>
          <div>
            <p class={s.fieldTitle} id="g-min">
              Số phút mỗi ngày
            </p>
            <Segmented
              labelId="g-min"
              options={MINUTE_OPTIONS.map((m) => ({ value: m, label: `${m}′`, aria: `${m} phút` }))}
              value={goal.budget.minutesPerDay}
              onChange={(m: MinutesPerDay) => set({ budget: { ...goal.budget, minutesPerDay: m } })}
              columns={5}
            />
          </div>
          <div>
            <p class={s.fieldTitle} id="g-prio">
              Ưu tiên kỹ năng (tuỳ chọn)
            </p>
            <Segmented
              labelId="g-prio"
              options={PRIORITIES.map(([v, l]) => ({ value: v, label: l }))}
              value={goal.priority}
              onChange={(v: SkillPriority) => set({ priority: v })}
              columns={4}
            />
          </div>

          <div
            class={`${s.feas} ${report.feasible ? s.feasOk : ''}`}
            role="status"
            aria-live="polite"
          >
            <p class={s.fieldTitle}>
              {report.feasible ? 'Mục tiêu khả thi' : 'Mục tiêu chưa khả thi'}
            </p>
            <div class={s.hours}>
              <span>
                Giờ cần (ước tính)
                <strong>{numVi(report.hoursNeeded)}</strong>
              </span>
              <span>
                Giờ bạn có
                <strong>{numVi(report.hoursAvailable)}</strong>
              </span>
              <span>
                Số tuần
                <strong>{numVi(report.weeks)}</strong>
              </span>
            </div>
            <p>{report.message}</p>
            {report.options.length > 0 && (
              <div class="stack" style={{ gap: 'var(--sp-2)', marginTop: 'var(--sp-3)' }}>
                {report.options.map((o) => (
                  <Button
                    key={o.kind}
                    variant="secondary"
                    onClick={() => setGoal(applyOption(goal, o))}
                  >
                    {describeOption(o, goal)}
                  </Button>
                ))}
              </div>
            )}
            <p class={p.sub} style={{ marginTop: 'var(--sp-2)' }}>
              Số giờ mỗi cấp là ước tính từ nguồn công khai (CEFR, ТРКИ, FSI), đã nhân hệ số cho
              người nói tiếng Việt. <a href={href('/about')}>Nguồn số liệu</a>
            </p>
          </div>
          {report.levelsMissingContent.length > 0 && (
            <Note tone="info" title="Nội dung cấp này đang được bổ sung">
              Hiện web mới có bài học tới cấp{' '}
              {LV(data.catalog.levels.filter((l) => l.units.length).at(-1)?.id ?? 'a1')}. Lộ trình
              vẫn được lập cho phần đã có; các tuần thuộc cấp{' '}
              {report.levelsMissingContent.map(LV).join(', ')} sẽ có bài khi nội dung ra mắt.
            </Note>
          )}
          {error && (
            <p role="alert" class={p.sub}>
              {error}
            </p>
          )}
          <div class={s.actions}>
            <Button type="submit" variant="primary" big disabled={!report.feasible || busy}>
              {editing ? 'Cập nhật lộ trình' : 'Tạo lộ trình'}
            </Button>
            {editing && (
              <LinkButton variant="secondary" href={href('/path')}>
                Huỷ
              </LinkButton>
            )}
          </div>
          {report.feasible && (
            <p class={p.sub}>
              Hạn hoàn thành {LV(to)}: {formatVi(deadlineOf(goal))}.
            </p>
          )}
        </form>
      </Card>
    </section>
  );
}

function examFor(l: Level): TorflExam {
  const hit = EXAMS.find(([, label]) => label.includes(`(${LV(l === 'a0' ? 'a1' : l)})`));
  return hit?.[0] ?? 'tea';
}
