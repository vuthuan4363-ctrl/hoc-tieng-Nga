import { Languages } from 'lucide-preact';
import type { ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { effectiveMode, setRuTasks, taskModeOf, useRuTasks } from '../lib/taskLang';
import { RuText } from './RuText';

interface Props {
  vi: string;
  /** Đề tiếng Nga; không có thì chỉ hiện tiếng Việt. */
  ru: string | undefined;
  /** Cấp của bài ('a0'…'c2'). */
  level: string | undefined;
  /** Phần tử bọc dòng đề chính (h1/h2/h3/legend… do nơi gọi quyết định). Dòng phụ là <span> khối, đặt được trong legend. */
  render: (main: ComponentChildren, lang: 'vi' | 'ru') => ComponentChildren;
}

/**
 * Đề bài theo cấp (DECISIONS mục 73): A0–A1 tiếng Việt + dòng Nga nhỏ; A2 song ngữ;
 * B1+ (hoặc A2 bật «Đề bằng tiếng Nga») chỉ tiếng Nga, có nút xem nghĩa tiếng Việt.
 */
export function TaskText({ vi, ru, level, render }: Props) {
  const ruOn = useRuTasks();
  const mode = effectiveMode(level, ruOn);
  const [showVi, setShowVi] = useState(false);
  useEffect(() => setShowVi(false), [vi]);
  if (!ru) return <>{render(<RuText text={vi} />, 'vi')}</>;
  if (mode === 'ru')
    return (
      <>
        {render(<RuText text={ru} lang="ru" />, 'ru')}
        <span class="task-vi-row">
          <button
            type="button"
            class="task-vi-toggle"
            aria-expanded={showVi}
            onClick={() => setShowVi((v) => !v)}
          >
            <Languages size={16} aria-hidden="true" />
            {showVi ? 'Ẩn nghĩa tiếng Việt' : 'Xem nghĩa tiếng Việt'}
          </button>
          {showVi && <span class="task-vi">{vi}</span>}
        </span>
      </>
    );
  return (
    <>
      {render(<RuText text={vi} />, 'vi')}
      <span class={mode === 'bi' ? 'task-ru task-ru-bi' : 'task-ru'} lang="ru">
        <RuText text={ru} lang="ru" />
      </span>
    </>
  );
}

/** Nút bật «Đề bằng tiếng Nga» — chỉ hiện ở bài cấp A2. */
export function RuTasksToggle({ level }: { level: string | undefined }) {
  const on = useRuTasks();
  if (taskModeOf(level) !== 'bi') return null;
  return (
    <button type="button" class="task-ru-switch" aria-pressed={on} onClick={() => setRuTasks(!on)}>
      <Languages size={16} aria-hidden="true" />
      Đề bằng tiếng Nga
    </button>
  );
}
