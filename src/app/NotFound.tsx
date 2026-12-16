import { LinkButton } from '../components/ui';
import { t } from '../lib/i18n';
import { href } from './router';

export default function NotFound() {
  return (
    <section class="stack">
      <h1>404</h1>
      <p>{t('common.notFound')}</p>
      <LinkButton href={href('/')} variant="primary">
        {t('common.goHome')}
      </LinkButton>
    </section>
  );
}
