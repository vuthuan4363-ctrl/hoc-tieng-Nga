/**
 * Màn hình bài tập toàn màn hình (DESIGN.md mục 3): không có thanh điều hướng; trên cùng là nút thoát,
 * thanh tiến độ và số câu; nút chính cố định ở đáy, rộng hết bề ngang (chân màn hình là nơi
 * CheckButton/Feedback đưa nội dung vào qua portal). Nội dung rộng tối đa 640px, căn giữa.
 */
import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { X } from 'lucide-preact';
import { ProgressBar } from './ui';
import s from './Immersive.module.css';

let openCount = 0;

export function Immersive({
  title,
  onExit,
  exitLabel = 'Thoát',
  progress,
  counter,
  children,
  footer,
}: {
  /** Tên màn hình cho trình đọc màn hình (tiêu đề ẩn). */
  title: string;
  onExit: () => void;
  exitLabel?: string;
  progress?: number;
  /** Ví dụ «Câu 4/12». */
  counter?: string;
  /** Hàm render nhận phần tử chân màn hình (để đưa nút/thẻ phản hồi xuống đáy). */
  children: (footer: HTMLElement | null) => ComponentChildren;
  /** Nội dung cố định ở chân màn hình (ngoài portal). */
  footer?: ComponentChildren;
}) {
  const [foot, setFoot] = useState<HTMLElement | null>(null);
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    openCount++;
    document.documentElement.classList.add('immersive-open');
    head.current?.focus();
    return () => {
      if (--openCount === 0) document.documentElement.classList.remove('immersive-open');
      prev?.focus?.();
    };
  }, []);
  return (
    <div class={s.overlay} role="dialog" aria-modal="true" aria-labelledby="immersive-title">
      <div class={s.frame}>
        <div class={s.bar}>
          <button type="button" class={s.exit} onClick={onExit} aria-label={exitLabel}>
            <X size={22} aria-hidden="true" />
          </button>
          {progress !== undefined && (
            <div class={s.prog}>
              <ProgressBar value={progress} label={`${title}: ${counter ?? ''}`} tone="ok" thick />
            </div>
          )}
          {counter && <span class={s.counter}>{counter}</span>}
        </div>
        <h1 id="immersive-title" class="visually-hidden" tabIndex={-1} ref={head}>
          {title}
        </h1>
        <div class={s.content}>{children(foot)}</div>
        <div class={s.footer} ref={setFoot}>
          {footer}
        </div>
      </div>
    </div>
  );
}
