import { href } from '../app/router';
import { t } from '../lib/i18n';
import s from './Logo.module.css';

/** Logo: ô vuông màu chính, chữ Я, chấm đỏ ở góc (DESIGN.md mục 4). */
export function Logo() {
  return (
    <a class={s.logo} href={href('/')}>
      <span class={s.mark} aria-hidden="true">
        Я
      </span>
      <span class={s.name}>{t('appName')}</span>
    </a>
  );
}
