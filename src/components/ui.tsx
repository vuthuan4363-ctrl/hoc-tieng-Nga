/** Thành phần giao diện dùng chung (DESIGN.md mục 4). */
import type { ComponentChildren, JSX, RefObject } from 'preact';
import { useRef } from 'preact/hooks';
import { t } from '../lib/i18n';
import s from './ui.module.css';

export type BtnVariant =
  'primary' | 'secondary' | 'ghost' | 'danger' | 'ok' | 'bad' | 'white' | 'soft';

interface ButtonProps extends Omit<JSX.HTMLAttributes<HTMLButtonElement>, 'size'> {
  variant?: BtnVariant;
  small?: boolean;
  /** Nút chính cỡ lớn (54px) — ở chân màn hình bài tập, nút Bắt đầu. */
  big?: boolean;
  block?: boolean;
  iconOnly?: boolean;
  type?: 'button' | 'submit';
  disabled?: boolean;
  btnRef?: RefObject<HTMLButtonElement>;
}

export function cls(...xs: (string | false | undefined | null)[]): string {
  return xs.filter(Boolean).join(' ');
}

function btnClass(
  variant: BtnVariant,
  o: { small?: boolean; big?: boolean; block?: boolean; iconOnly?: boolean },
  extra?: unknown,
) {
  return cls(
    s.btn,
    s[variant],
    o.small && s.small,
    o.big && s.big,
    o.block && s.block,
    o.iconOnly && s.iconOnly,
    extra as string,
  );
}

export function Button({
  variant = 'secondary',
  small,
  big,
  block,
  iconOnly,
  class: c,
  type = 'button',
  btnRef,
  ...rest
}: ButtonProps) {
  return (
    <button
      ref={btnRef}
      type={type}
      class={btnClass(variant, { small, big, block, iconOnly }, c)}
      {...rest}
    />
  );
}

interface LinkButtonProps extends JSX.HTMLAttributes<HTMLAnchorElement> {
  href: string;
  target?: string;
  rel?: string;
  variant?: BtnVariant;
  small?: boolean;
  big?: boolean;
  block?: boolean;
}
export function LinkButton({
  variant = 'secondary',
  small,
  big,
  block,
  class: c,
  ...rest
}: LinkButtonProps) {
  return <a class={btnClass(variant, { small, big, block }, c)} {...rest} />;
}

export function Card({
  children,
  class: c,
  ...rest
}: JSX.HTMLAttributes<HTMLElement> & { children?: ComponentChildren }) {
  return (
    <section class={cls(s.card, c as string)} {...rest}>
      {children}
    </section>
  );
}

/** Tiêu đề thẻ (17px, font tiêu đề). */
export function CardTitle({
  children,
  as: As = 'h2',
  id,
}: {
  children: ComponentChildren;
  as?: 'h2' | 'h3';
  id?: string;
}) {
  return (
    <As class={s.cardTitle} id={id}>
      {children}
    </As>
  );
}

export function ProgressBar({
  value,
  label,
  tone = 'pri',
  thick,
}: {
  value: number;
  label: string;
  tone?: 'pri' | 'ok' | 'gold';
  thick?: boolean;
}) {
  const pct = Math.max(0, Math.min(100, Math.round(value * 100)));
  return (
    <div
      class={cls(s.progress, thick && s.progressThick)}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
    >
      <div class={cls(s.progressFill, s[`fill_${tone}`])} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Badge({
  children,
  tone,
}: {
  children: ComponentChildren;
  tone?: 'warn' | 'ok' | 'pri' | 'bad';
}) {
  return (
    <span
      class={cls(
        s.badge,
        tone === 'warn' && s.badgeWarn,
        tone === 'ok' && s.badgeOk,
        tone === 'pri' && s.badgePri,
        tone === 'bad' && s.badgeBad,
      )}
    >
      {children}
    </span>
  );
}

export function Loading() {
  return (
    <div class={s.state} role="status" aria-live="polite">
      <span class={s.spinner} aria-hidden="true" />
      {t('common.loading')}
    </div>
  );
}

export function ErrorState({ onRetry, message }: { onRetry?: () => void; message?: string }) {
  return (
    <div class={s.state} role="alert">
      <p>{message ?? t('common.loadError')}</p>
      {onRetry && <Button onClick={onRetry}>{t('common.retry')}</Button>}
    </div>
  );
}

export function Note({
  tone = 'info',
  title,
  children,
}: {
  tone?: 'info' | 'warn' | 'vi' | 'ok' | 'gold';
  title: string;
  children: ComponentChildren;
}) {
  return (
    <aside
      class={cls(
        s.note,
        tone === 'warn' && s.noteWarn,
        tone === 'vi' && s.noteVi,
        tone === 'ok' && s.noteOk,
        tone === 'gold' && s.noteGold,
      )}
    >
      <div class={s.noteTitle}>{title}</div>
      {children}
    </aside>
  );
}

/** Tiêu đề trang: h1 + dòng phụ, có thể kèm phần tử bên phải. */
export function PageHead({
  title,
  lead,
  aside,
}: {
  title: ComponentChildren;
  lead?: ComponentChildren;
  aside?: ComponentChildren;
}) {
  return (
    <div class={s.pageHead}>
      <div>
        <h1>{title}</h1>
        {lead && <p class={s.lead}>{lead}</p>}
      </div>
      {aside}
    </div>
  );
}

export interface SegOption<V extends string | number> {
  value: V;
  label: ComponentChildren;
  /** Nhãn cho trình đọc màn hình nếu label là ký hiệu (ví dụ 20′). */
  aria?: string;
}

/**
 * Bộ chọn dạng phân đoạn (DESIGN.md mục 4): các ô bằng nhau, ô đang chọn viền và nền màu chính.
 * role="radiogroup", di chuyển bằng phím mũi tên theo chuẩn ARIA.
 */
export function Segmented<V extends string | number>({
  label,
  labelId,
  options,
  value,
  onChange,
  columns,
}: {
  label?: string;
  labelId?: string;
  options: SegOption<V>[];
  value: V | null;
  onChange: (v: V) => void;
  columns?: number;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const idx = options.findIndex((o) => o.value === value);
  const move = (to: number) => {
    const n = (to + options.length) % options.length;
    onChange(options[n]!.value);
    refs.current[n]?.focus();
  };
  return (
    <div
      class={s.seg}
      role="radiogroup"
      aria-label={labelId ? undefined : label}
      aria-labelledby={labelId}
      style={{ '--cols': String(columns ?? Math.min(options.length, 4)) }}
    >
      {options.map((o, i) => {
        const on = o.value === value;
        return (
          <button
            key={String(o.value)}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={o.aria}
            tabIndex={on || (idx < 0 && i === 0) ? 0 : -1}
            class={s.segItem}
            onClick={() => onChange(o.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                e.preventDefault();
                move(i + 1);
              } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                e.preventDefault();
                move(i - 1);
              }
            }}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** Vòng tiến độ (mục tiêu ngày): SVG, màu --ok, số ở giữa. */
export function Ring({
  value,
  children,
  label,
  size = 96,
}: {
  value: number;
  children: ComponentChildren;
  label: string;
  size?: number;
}) {
  const pct = Math.max(0, Math.min(1, value));
  const r = 42;
  const c = 2 * Math.PI * r;
  return (
    <div
      class={s.ring}
      style={{ width: `${size}px`, height: `${size}px` }}
      role="img"
      aria-label={label}
    >
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r={r} class={s.ringTrack} />
        <circle
          cx="50"
          cy="50"
          r={r}
          class={s.ringFill}
          opacity={pct > 0 ? 1 : 0}
          stroke-dasharray={`${(c * pct).toFixed(1)} ${c.toFixed(1)}`}
        />
      </svg>
      <span class={s.ringText} aria-hidden="true">
        {children}
      </span>
    </div>
  );
}

/** Chip nhỏ (nhãn chủ đề, phân loại). */
export function Chip({ children, tone }: { children: ComponentChildren; tone?: 'pri' }) {
  return <span class={cls(s.chip, tone === 'pri' && s.chipPri)}>{children}</span>;
}
