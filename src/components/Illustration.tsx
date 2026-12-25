/**
 * Minh hoạ SVG (DESIGN.md mục 5). Bộ hình nằm ở `illustrations/scenes.tsx`, tải lười một lần cho cả app
 * (khoảng 7 KB nén), nên lần tải đầu không phải gánh cả bộ. Trong lúc tải hiện một nền trời cùng
 * kích thước để bố cục không xê dịch.
 *
 * Hình vẽ trên khung 400 × 320. Khung hiển thị thường dẹt hơn (đầu Unit trên điện thoại chỉ cao 128px), nên chỉ
 * thấy được một dải ngang của hình. Mỗi hình khai báo «vùng chính» theo chiều dọc (`FOCUS` trong scenes.tsx):
 * ta đo khung thật rồi dời dải nhìn thấy để vùng chính luôn nằm trọn trong khung.
 */
import type { JSX } from 'preact';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { ArtName } from '../../content/schema';
import { ART_H, ART_W, DEFAULT_FOCUS, visibleBand } from './illustrationBand';

export type IllustrationName = ArtName;

interface SceneModule {
  default: Record<ArtName, (id: string) => JSX.Element>;
  FOCUS: Record<ArtName, readonly [number, number]>;
}
let scenes: SceneModule | null = null;
let loading: Promise<SceneModule> | null = null;

function loadScenes(): Promise<SceneModule> {
  loading ??= import('./illustrations/scenes').then((m) => (scenes = m));
  return loading;
}

export function Illustration({
  name,
  class: c,
  showFocus,
}: {
  name: ArtName;
  class?: string;
  /** Vẽ khung nét đứt quanh vùng chính (trang #/admin/art). */
  showFocus?: boolean;
}) {
  const [art, setArt] = useState<SceneModule | null>(scenes);
  const ref = useRef<SVGSVGElement>(null);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);

  useLayoutEffect(() => {
    if (!art) void loadScenes().then(setArt);
  }, [art]);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      setBox((b) => (b && b.w === r.width && b.h === r.height ? b : { w: r.width, h: r.height }));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const focus = art?.FOCUS[name] ?? DEFAULT_FOCUS;
  const band = box ? visibleBand(box.w, box.h, focus) : { y: 0, h: ART_H };
  // Trùng id giữa hai hình cùng loại không sao: định nghĩa gradient giống hệt nhau.
  const id = `il-${name}`;
  return (
    <svg
      ref={ref}
      class={c}
      viewBox={`0 ${band.y.toFixed(1)} ${ART_W} ${band.h.toFixed(1)}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
      data-art={name}
    >
      {art ? art.default[name](id) : <rect width={ART_W} height={ART_H} fill="#5670F5" />}
      {art && (
        <rect
          data-focus=""
          x="4"
          y={focus[0]}
          width={ART_W - 8}
          height={focus[1] - focus[0]}
          fill="none"
          stroke={showFocus ? '#FFFFFF' : 'none'}
          stroke-width="3"
          stroke-dasharray="10 8"
        />
      )}
    </svg>
  );
}
