import type { ComponentChildren, JSX } from 'preact';
import { t } from '../lib/i18n';
import s from './ui.module.css';

type BtnVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface ButtonProps extends Omit<JSX.HTMLAttributes<HTMLButtonElement>, 'size'> {
  variant?: BtnVariant;
  small?: boolean;
  block?: boolean;
  iconOnly?: boolean;
  type?: 'button' | 'submit';
  disabled?: boolean;
}

function cls(...xs: (string | false | undefined | null)[]): string {
  return xs.filter(Boolean).join(' ');
}

export function Button({
  variant = 'secondary',
  small,
  block,
  iconOnly,
  class: c,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      class={cls(
        s.btn,
        s[variant],
        small && s.small,
        block && s.block,
        iconOnly && s.iconOnly,
        c as string,
      )}
      {...rest}
    />
  );
}

interface LinkButtonProps extends JSX.HTMLAttributes<HTMLAnchorElement> {
  href: string;
  variant?: BtnVariant;
  small?: boolean;
  block?: boolean;
}
export function LinkButton({
  variant = 'secondary',
  small,
  block,
  class: c,
  ...rest
}: LinkButtonProps) {
  return (
    <a class={cls(s.btn, s[variant], small && s.small, block && s.block, c as string)} {...rest} />
  );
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

export function ProgressBar({ value, label }: { value: number; label: string }) {
  const pct = Math.max(0, Math.min(100, Math.round(value * 100)));
  return (
    <div
      class={s.progress}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
    >
      <div class={s.progressFill} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Badge({ children, tone }: { children: ComponentChildren; tone?: 'warn' | 'ok' }) {
  return (
    <span class={cls(s.badge, tone === 'warn' && s.badgeWarn, tone === 'ok' && s.badgeOk)}>
      {children}
    </span>
  );
}

export function Loading() {
  return (
    <div class={s.state} role="status" aria-live="polite">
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
  tone?: 'info' | 'warn' | 'vi';
  title: string;
  children: ComponentChildren;
}) {
  return (
    <aside class={cls(s.note, tone === 'warn' && s.noteWarn, tone === 'vi' && s.noteVi)}>
      <div class={s.noteTitle}>{title}</div>
      {children}
    </aside>
  );
}

export { cls };
