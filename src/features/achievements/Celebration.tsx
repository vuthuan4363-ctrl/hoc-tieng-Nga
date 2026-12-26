/**
 * Màn hình ăn mừng khi xong Unit (đạt bài kiểm tra cuối Unit) hoặc xong một cấp (UX2-4).
 * Hiệu ứng nhẹ, chỉ chạy khi chế độ chuyển động là "full"; đóng bằng Esc hoặc nút ×.
 */
import { createPortal } from 'preact/compat';
import { useEffect, useRef } from 'preact/hooks';
import { Smartphone, X } from 'lucide-preact';
import type { Unit } from '../../../content/schema';
import { href } from '../../app/router';
import { BadgeArt } from '../../components/BadgeArt';
import { LinkButton } from '../../components/ui';
import { nextUnit, unitStatuses } from '../../lib/course';
import { takeInstallOffer } from '../../lib/install';
import { BADGES } from '../../lib/motivation';
import { useSettings, useStore } from '../../lib/store';
import { useAsync } from '../../lib/useAsync';
import { loadAchievements } from './data';
import s from './Achievements.module.css';

const COLORS = ['var(--pri)', 'var(--gold)', 'var(--ok)', 'var(--red)', 'var(--lvl-a0)'];

export function Celebration({ unit, onClose }: { unit: Unit; onClose: () => void }) {
  const store = useStore();
  const settings = useSettings();
  const st = useAsync(async () => {
    const a = await loadAchievements(store, settings);
    const statuses = unitStatuses(a.catalog, a.units);
    const level = a.catalog.levels.find((l) => l.id === unit.level);
    const levelDone =
      !!level &&
      level.units.length > 0 &&
      level.units.every((u) => statuses.get(u.id) === 'passed');
    // Lời mời cài app: một lần duy nhất, sau Unit đầu tiên học xong (UX2-6).
    const offerInstall = await takeInstallOffer(store);
    return {
      levelDone,
      level,
      next: nextUnit(a.catalog, a.units),
      newly: a.badges.newly,
      offerInstall,
    };
  }, [unit.id]);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      } else if (e.key === 'Tab' && box.current) {
        // Giữ focus trong hộp thoại.
        const f = [...box.current.querySelectorAll<HTMLElement>('a[href], button')];
        if (!f.length) return;
        const i = f.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && i <= 0) {
          e.preventDefault();
          f[f.length - 1]!.focus();
        } else if (!e.shiftKey && i === f.length - 1) {
          e.preventDefault();
          f[0]!.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      prev?.focus?.();
    };
  }, [onClose]);

  const ready = st.status === 'ok';
  useEffect(() => {
    if (ready) box.current?.querySelector<HTMLElement>('a[data-primary]')?.focus();
  }, [ready]);

  const data = ready ? st.data : null;
  const title = data?.levelDone ? `Hoàn thành ${data.level?.title ?? 'cấp'}!` : 'Hoàn thành Unit!';
  const newBadges = BADGES.filter((b) => data?.newly.includes(b.id));
  const nextHref = data?.next ? href(`/unit/${data.next.id}`) : href('/path');

  return createPortal(
    <div class={s.backdrop} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={box}
        class={s.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="celebrate-h"
        aria-describedby="celebrate-d"
      >
        <div class={s.confetti} aria-hidden="true">
          {Array.from({ length: 18 }, (_, i) => (
            <i
              key={i}
              style={{
                left: `${(i * 37) % 100}%`,
                background: COLORS[i % COLORS.length],
                animationDelay: `${(i % 6) * 0.12}s`,
              }}
            />
          ))}
        </div>
        <button type="button" class={s.close} onClick={onClose} aria-label="Đóng">
          <X size={22} aria-hidden="true" />
        </button>
        <span class={s.trophy}>
          <BadgeArt icon={data?.levelDone ? 'level' : 'unit'} earned />
        </span>
        <h2 id="celebrate-h">{title}</h2>
        <p id="celebrate-d">
          Bạn đã đạt bài kiểm tra cuối Unit «{unit.titleVi}».
          {data?.levelDone && ' Đây là Unit cuối cùng của cấp này.'}
          {data?.next && ` Unit tiếp theo đã mở: «${data.next.titleVi}».`}
        </p>
        {newBadges.length > 0 && (
          <>
            <h3>Huy hiệu mới</h3>
            <ul class={s.newBadges}>
              {newBadges.map((b) => (
                <li key={b.id}>
                  <BadgeArt icon={b.icon} earned />
                  <strong>{b.label}</strong>
                </li>
              ))}
            </ul>
          </>
        )}
        {data?.offerInstall && (
          <section class={s.installOffer} aria-labelledby="install-offer-h">
            <h3 id="install-offer-h">
              <Smartphone size={20} aria-hidden="true" /> Cài app lên màn hình chính?
            </h3>
            <p>Mở nhanh bằng một chạm và học được cả khi không có mạng. Không cần kho ứng dụng.</p>
            <div>
              <LinkButton small href={href('/install')} onClick={onClose}>
                Xem cách cài
              </LinkButton>
            </div>
          </section>
        )}
        <div class={s.actions}>
          <LinkButton variant="primary" href={nextHref} onClick={onClose} data-primary>
            Học tiếp
          </LinkButton>
          <LinkButton variant="secondary" href={href('/achievements')} onClick={onClose}>
            Xem thành tích
          </LinkButton>
        </div>
      </div>
    </div>,
    document.body,
  );
}
