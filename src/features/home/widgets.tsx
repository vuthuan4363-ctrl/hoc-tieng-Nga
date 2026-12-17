/** Các thẻ của trang chủ theo mockup (DESIGN.md mục 4). */
import { ArrowRight } from 'lucide-preact';
import type { ComponentChildren } from 'preact';
import type { CatalogUnit, DictEntry } from '../../../content/schema';
import { href } from '../../app/router';
import { AudioButton } from '../../components/AudioButton';
import { Illustration, illustrationFor } from '../../components/Illustration';
import { Card, CardTitle, Chip, LinkButton, Ring, cls } from '../../components/ui';
import { dayKey, isActive } from '../../lib/activity';
import { UNIT_PARTS, type DayActivity, type UnitProgress } from '../../lib/storage/types';
import { PART_LABELS } from '../lessons/parts';
import { nextPart } from '../../lib/course';
import s from './Home.module.css';
import { noBreakHyphens } from '../../lib/nobr';

/** Thẻ bài tiếp theo: nền màu chính, chữ trắng, minh hoạ bên phải. */
export function HeroCard({
  unit,
  progress,
  cta,
  ctaHref,
  label = 'Bài tiếp theo',
  extra,
}: {
  unit: CatalogUnit;
  progress: UnitProgress | undefined;
  cta?: string;
  ctaHref?: string;
  label?: string;
  extra?: ComponentChildren;
}) {
  const done = UNIT_PARTS.filter((x) => progress?.done.includes(x)).length;
  const part = nextPart(progress);
  return (
    <section class={s.hero} aria-labelledby="hero-title">
      <div class={s.heroText}>
        <span class={s.tag}>
          {unit.level.toUpperCase()} · Unit {unit.order} · {label}
        </span>
        <h2 id="hero-title" class={s.heroRu} lang="ru">
          {noBreakHyphens(unit.titleRu)}
        </h2>
        <p class={s.heroVi}>{unit.titleVi}</p>
        <div
          class={s.steps}
          role="img"
          aria-label={`Đã xong ${done} trên ${UNIT_PARTS.length} phần`}
        >
          {UNIT_PARTS.map((x) => (
            <i key={x} class={progress?.done.includes(x) ? s.stepDone : undefined} />
          ))}
        </div>
        <p class={s.heroNext}>
          {progress ? `Phần tiếp theo: ${PART_LABELS[part]}` : `Khoảng ${unit.minutes} phút`}
        </p>
        <div class={s.heroActions}>
          <LinkButton variant="white" big href={ctaHref ?? href(`/unit/${unit.id}/${part}`)}>
            {cta ?? (progress ? 'Học tiếp' : 'Bắt đầu')}
            <ArrowRight size={20} aria-hidden="true" />
          </LinkButton>
          {extra}
        </div>
      </div>
      <Illustration name={illustrationFor(unit.topics, unit.level)} class={s.art} />
    </section>
  );
}

const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const WEEKDAYS_LONG = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ nhật'];

/** Vòng mục tiêu ngày + 7 ô ngày trong tuần (vàng = đã học, viền nét đứt = hôm nay). */
export function GoalCard({
  minutes,
  goal,
  activity,
  today = new Date(),
}: {
  minutes: number;
  goal: number;
  activity: DayActivity[];
  today?: Date;
}) {
  const map = new Map(activity.map((a) => [a.day, a]));
  const wd = (today.getDay() + 6) % 7;
  const monday = new Date(today);
  monday.setDate(today.getDate() - wd);
  const left = Math.max(0, goal - minutes);
  return (
    <Card>
      <CardTitle>Mục tiêu hôm nay</CardTitle>
      <div class={s.goal}>
        <Ring value={minutes / goal} label={`Đã học ${minutes} trên ${goal} phút`}>
          {minutes}′
        </Ring>
        <div>
          <strong>
            {minutes} / {goal} phút
          </strong>
          <p class={s.goalNote}>
            {left === 0 ? 'Đã đạt mục tiêu hôm nay!' : `Còn ${left} phút nữa là đạt.`}
          </p>
        </div>
      </div>
      <ol class={s.week} aria-label="Các ngày học trong tuần này">
        {WEEKDAYS.map((d, i) => {
          const day = new Date(monday);
          day.setDate(monday.getDate() + i);
          const k = dayKey(day);
          const done = isActive(map.get(k));
          const isToday = i === wd;
          return (
            <li key={d} class={cls(done && s.dayDone, isToday && s.dayToday)}>
              <i aria-hidden="true" />
              <span aria-hidden="true">{d}</span>
              <span class="visually-hidden">
                {WEEKDAYS_LONG[i]}: {done ? 'đã học' : isToday ? 'hôm nay, chưa học' : 'chưa học'}
              </span>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}

/** Thẻ ôn tập: số thẻ đến hạn thật to, ước tính phút, chip phân loại. */
export function ReviewCard({
  words,
  grammar,
  mistakes,
}: {
  words: number;
  grammar: number;
  mistakes: number;
}) {
  const total = words + grammar + mistakes;
  // Ước tính: ~15 giây mỗi thẻ, ~40 giây mỗi câu sai làm lại.
  const mins = Math.max(1, Math.round((words * 15 + grammar * 20 + mistakes * 40) / 60));
  return (
    <Card>
      <CardTitle>Ôn tập đến hạn</CardTitle>
      <div class={s.rev}>
        <div>
          <div class={s.big}>{total}</div>
          <div class={s.revNote}>
            {total > 0 ? `mục cần ôn · khoảng ${mins} phút` : 'Không có gì đến hạn'}
          </div>
        </div>
        <LinkButton variant={total > 0 ? 'primary' : 'secondary'} href={href('/review')}>
          Ôn ngay
        </LinkButton>
      </div>
      <div class={s.mini}>
        <Chip>Từ vựng {words}</Chip>
        <Chip>Ngữ pháp {grammar}</Chip>
        <Chip>Lỗi sai {mistakes}</Chip>
      </div>
    </Card>
  );
}

export interface PathStep {
  level: string;
  title: string;
  sub: string;
  pct: number | null;
  state: 'done' | 'now' | 'todo';
}

/** Đường lộ trình theo cấp: mốc xong màu xanh lá, mốc hiện tại màu chính có quầng sáng. */
export function PathList({ steps }: { steps: PathStep[] }) {
  return (
    <ol class={s.path}>
      {steps.map((x) => (
        <li key={x.level} class={cls(x.state === 'done' && s.pDone, x.state === 'now' && s.pNow)}>
          <span class={s.dot} aria-hidden="true">
            {x.level.toUpperCase()}
          </span>
          <span>
            <b>
              <span class="visually-hidden">{x.level.toUpperCase()}: </span>
              {x.title}
            </b>
            <small>{x.sub}</small>
          </span>
          <span class={s.pct}>
            {x.pct === null ? '—' : `${x.pct}%`}
            <span class="visually-hidden">
              {x.state === 'done' ? ' (đã xong)' : x.state === 'now' ? ' (đang học)' : ''}
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
}

/** Từ của ngày: từ có trọng âm, nút nghe tròn, nghĩa, ngữ pháp, một câu ví dụ. */
export function WordOfDay({ entry, info }: { entry: DictEntry; info: string }) {
  const ex = entry.examples[0];
  return (
    <Card class={s.wod}>
      <CardTitle>Từ của ngày</CardTitle>
      <div class={s.wodRow}>
        <span class={s.wodRu} lang="ru">
          {entry.ru}
        </span>
        <AudioButton
          text={entry.ru}
          bucket={entry.level}
          voice={entry.voice}
          round
          label={`Nghe ${entry.ru}`}
        />
      </div>
      <p class={s.wodMeaning}>
        <strong>{entry.vi.join('; ')}</strong> · {info}
      </p>
      {ex && (
        <div class={s.wodEx}>
          <span lang="ru">{ex.ru}</span> — {ex.vi}
        </div>
      )}
    </Card>
  );
}
