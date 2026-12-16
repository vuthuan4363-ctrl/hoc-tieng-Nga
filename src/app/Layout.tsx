import type { ComponentChildren, RefObject } from 'preact';
import { BookOpen, GraduationCap, House, Library, Menu, Repeat } from 'lucide-preact';
import { t } from '../lib/i18n';
import { href, type Route } from './router';
import s from './Layout.module.css';

const NAV = [
  { path: '/', key: 'home', icon: House, match: [''] },
  { path: '/learn', key: 'learn', icon: GraduationCap, match: ['learn', 'unit'] },
  { path: '/review', key: 'review', icon: Repeat, match: ['review', 'mistakes'] },
  { path: '/dictionary', key: 'dictionary', icon: BookOpen, match: ['dictionary'] },
  {
    path: '/more',
    key: 'more',
    icon: Menu,
    match: ['more', 'reference', 'settings', 'progress', 'demo', 'about', 'import', 'admin'],
  },
] as const;

export function Layout({
  route,
  mainRef,
  children,
}: {
  route: Route;
  mainRef: RefObject<HTMLElement>;
  children: ComponentChildren;
}) {
  const section = route.segments[0] ?? '';
  return (
    <div class={s.shell}>
      <a
        class="skip-link"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          mainRef.current?.focus();
        }}
      >
        {t('skipToContent')}
      </a>
      <header class={s.header}>
        <a class={s.brand} href={href('/')}>
          <Library size={22} aria-hidden="true" />
          <span>{t('appName')}</span>
        </a>
        <nav class={s.topNav} aria-label={t('nav.main')}>
          <ul>
            {NAV.map((n) => (
              <li key={n.path}>
                <a
                  href={href(n.path)}
                  aria-current={
                    (n.match as readonly string[]).includes(section) ? 'page' : undefined
                  }
                >
                  {t(`nav.${n.key}`)}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main id="main" class={s.main} ref={mainRef} tabIndex={-1}>
        {children}
      </main>
      <nav class={s.bottomNav} aria-label={t('nav.main')}>
        <ul>
          {NAV.map((n) => {
            const Icon = n.icon;
            const cur = (n.match as readonly string[]).includes(section);
            return (
              <li key={n.path}>
                <a href={href(n.path)} aria-current={cur ? 'page' : undefined}>
                  <Icon size={22} aria-hidden="true" />
                  <span>{t(`nav.${n.key}`)}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
