/**
 * Minh hoạ SVG (DESIGN.md mục 5). Bộ hình nằm ở `illustrations/scenes.tsx`, tải lười một lần cho cả app
 * (khoảng 10 KB nén), nên trang đầu không phải gánh hơn 30 hình. Trong lúc tải hiện một nền trời cùng
 * kích thước để bố cục không xê dịch.
 */
import type { JSX } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import type { ArtName } from '../../content/schema';

export type IllustrationName = ArtName;

type Scenes = Record<ArtName, (id: string) => JSX.Element>;
let scenes: Scenes | null = null;
let loading: Promise<Scenes> | null = null;

function loadScenes(): Promise<Scenes> {
  loading ??= import('./illustrations/scenes').then((m) => (scenes = m.default));
  return loading;
}

export function Illustration({ name, class: c }: { name: ArtName; class?: string }) {
  const [art, setArt] = useState<Scenes | null>(scenes);
  useEffect(() => {
    if (!art) void loadScenes().then(setArt);
  }, [art]);
  // Trùng id giữa hai hình cùng loại không sao: định nghĩa gradient giống hệt nhau.
  const id = `il-${name}`;
  return (
    <svg
      class={c}
      viewBox="0 0 400 320"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      {art ? art[name](id) : <rect width="400" height="320" fill="#5670F5" />}
    </svg>
  );
}
