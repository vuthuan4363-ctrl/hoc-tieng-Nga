import type { ComponentChildren, RefObject } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import {
  BookOpen,
  ChartNoAxesColumn,
  Headphones,
  LibraryBig,
  Gamepad2,
  House,
  Info,
  LayoutGrid,
  Menu,
  NotebookPen,
  Repeat,
  Route as RouteIcon,
  Settings as SettingsIcon,
  Table2,
  Trophy,
  X,
} from 'lucide-preact';
import { Logo } from '../components/Logo';
import { StatChips } from '../components/StatChips';
import { t } from '../lib/i18n';
import { accessNote } from '../lib/access/access';
import { OfflineReadyBar, UpdateBar, useBottomNavHeight } from './PwaPrompt';
import { href, type Route } from './router';
import s from './Layout.module.css';

/** Năm mục điều hướng chính (DESIGN.md mục 3). */
const NAV = [
  { path: '/', key: 'home', icon: House, match: [''] },
  {
    path: '/path',
    key: 'path',
    icon: RouteIcon,
    match: ['path', 'learn', 'unit', 'goal', 'start', 'placement', 'checkpoint'],
  },
  { path: '/review', key: 'review', icon: Repeat, match: ['review'] },
  { path: '/games', key: 'games', icon: Gamepad2, match: ['games'] },
  { path: '/dictionary', key: 'dictionary', icon: BookOpen, match: ['dictionary'] },
] as const;

/** Các trang phụ trong menu của thanh trên. */
export const MENU = [
  { path: '/progress', key: 'progress', icon: ChartNoAxesColumn },
  { path: '/achievements', key: 'achievements', icon: Trophy },
  { path: '/library', key: 'library', icon: LibraryBig },
  { path: '/listen', key: 'listen', icon: Headphones },
  { path: '/mistakes', key: 'mistakes', icon: NotebookPen },
  { path: '/reference', key: 'reference', icon: Table2 },
  { path: '/settings', key: 'settings', icon: SettingsIcon },
  { path: '/demo', key: 'demo', icon: LayoutGrid },
  { path: '/about', key: 'about', icon: Info },
] as const;

function MenuButton({ section }: { section: string }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        btn.current?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [open]);
  useEffect(() => setOpen(false), [section]);
  const active = MENU.some((m) => m.path.slice(1) === section) || section === 'more';
  return (
    <div class={s.menuWrap} ref={wrap}>
      <button
        ref={btn}
        type="button"
        class={s.menuBtn}
        data-active={active || undefined}
        aria-expanded={open}
        aria-controls="app-menu"
        aria-label={t('nav.more')}
        onClick={() => setOpen(!open)}
      >
        {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
      </button>
      {open && (
        <nav id="app-menu" class={s.menu} aria-label={t('nav.more')}>
          <ul>
            {MENU.map((m) => {
              const Icon = m.icon;
              return (
                <li key={m.path}>
                  <a
                    href={href(m.path)}
                    aria-current={section === m.path.slice(1) ? 'page' : undefined}
                    onClick={() => setOpen(false)}
                  >
                    <Icon size={20} aria-hidden="true" />
                    {t(`nav.${m.key}`)}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </div>
  );
}

export function Layout({
  route,
  mainRef,
  children,
  ready,
}: {
  route: Route;
  mainRef: RefObject<HTMLElement>;
  children: ComponentChildren;
  /** Store đã sẵn sàng (để hiện chip chuỗi ngày/XP). */
  ready: boolean;
}) {
  const section = route.segments[0] ?? '';
  const isCur = (match: readonly string[]) => match.includes(section);
  const bottomNav = useRef<HTMLElement>(null);
  useBottomNavHeight(bottomNav);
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
        <div class={s.headerIn}>
          <Logo />
          <nav class={s.topNav} aria-label={t('nav.main')}>
            <ul>
              {NAV.map((n) => (
                <li key={n.path}>
                  <a href={href(n.path)} aria-current={isCur(n.match) ? 'page' : undefined}>
                    {t(`nav.${n.key}`)}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div class={s.tools}>
            {ready && <StatChips />}
            <MenuButton section={section} />
          </div>
        </div>
        <UpdateBar />
        <OfflineReadyBar />
      </header>
      <main id="main" class={s.main} ref={mainRef} tabIndex={-1}>
        {children}
        <EditionFooter />
      </main>
      <nav class={s.bottomNav} aria-label={t('nav.main')} ref={bottomNav}>
        <ul>
          {NAV.map((n) => {
            const Icon = n.icon;
            const cur = isCur(n.match);
            return (
              <li key={n.path}>
                <a href={href(n.path)} aria-current={cur ? 'page' : undefined}>
                  <span class={s.navIcon}>
                    <Icon size={22} aria-hidden="true" />
                  </span>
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

/** «Bản dành cho: <ghi chú>» của mã mời trên máy này (DECISIONS mục 63); mã không có ghi chú thì không hiện. */
function EditionFooter() {
  const note = accessNote();
  if (!note) return null;
  return (
    <footer class={s.edition}>
      Bản dành cho: <span>{note}</span>
    </footer>
  );
}
