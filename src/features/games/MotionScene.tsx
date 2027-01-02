/**
 * Hình minh hoạ đường đi cho trò «Động từ chuyển động»: kiểu đường đi (một hướng, đi rồi về, nhiều lần,
 * qua lại; với tiền tố: lên đường, đến, rời đi, vào, ra, ghé qua, đến tận, đi qua; B1: đi ngang qua, đi vòng,
 * tới sát gần, rời ra xa, tụ về một chỗ, toả ra nhiều hướng) × cách di chuyển
 * (đi bộ, xe, máy bay, tàu thuyền, chạy, mang, dẫn, chở). SVG phẳng tự vẽ,
 * dùng màu theo theme (currentColor + biến CSS) nên đọc được ở cả chế độ sáng và tối.
 * Nội dung hình được mô tả bằng lời ngay dưới hình (MOTION_LABEL), nên SVG để aria-hidden.
 */
import type { JSX } from 'preact';
import { useId } from 'preact/hooks';
import type { MotionMode, MotionRoute } from '../../../content/schema';
import g from './Games.module.css';

export const ROUTE_LABEL: Record<MotionRoute, string> = {
  one: 'Một lần, một hướng: đang trên đường tới đích',
  round: 'Đi tới rồi quay về: chuyến đi đã xong',
  habit: 'Lặp lại nhiều lần: thói quen',
  around: 'Đi qua lại, không có đích',
  setoff: 'Vừa rời nhà, bắt đầu lên đường',
  arrive: 'Đã tới đích, có mặt ở nơi đến',
  leave: 'Rời khỏi chỗ này, không còn ở đây',
  enter: 'Đi từ ngoài vào trong toà nhà',
  exit: 'Đi từ trong toà nhà ra ngoài',
  dropin: 'Trên đường đi, ghé vào một chỗ rồi đi tiếp',
  reach: 'Đi đến tận một điểm rồi dừng',
  cross: 'Đi qua đường, sang bên kia',
  pass: 'Đi ngang qua một toà nhà, không dừng lại',
  circle: 'Đi vòng quanh vật cản rồi đi tiếp',
  approach: 'Tới sát gần một người hoặc một chỗ',
  away: 'Rời ra xa một chút khỏi một người hoặc một chỗ',
  gather: 'Từ nhiều nơi tụ về một chỗ',
  scatter: 'Từ một chỗ toả ra nhiều hướng',
};

export const MODE_LABEL: Record<MotionMode, string> = {
  foot: 'đi bộ',
  vehicle: 'đi bằng xe',
  air: 'bay',
  water: 'đi trên nước',
  run: 'chạy',
  carry: 'mang đồ, đi bộ',
  lead: 'dẫn người hoặc con vật, đi bộ',
  cargo: 'chở bằng xe',
};

/** Biểu tượng cách di chuyển, trong ô 40 × 40. */
const ICON: Record<MotionMode, JSX.Element> = {
  foot: (
    <g class={g.sceneStroke}>
      <circle cx="20" cy="7" r="5" />
      <path d="M20 12 v14 M12 18 h16 M20 26 l-7 12 M20 26 l7 12" />
    </g>
  ),
  run: (
    <g class={g.sceneStroke}>
      <circle cx="25" cy="7" r="5" />
      <path d="M23 12 l-5 14 M12 17 l8 -2 l9 4 M18 26 l-9 7 M18 26 l8 12 M1 14 h6 M0 22 h6 M2 30 h6" />
    </g>
  ),
  vehicle: (
    <g>
      <rect x="2" y="8" width="36" height="22" rx="5" class={g.sceneFill} />
      <rect x="6" y="12" width="9" height="8" rx="2" class={g.sceneWin} />
      <rect x="18" y="12" width="9" height="8" rx="2" class={g.sceneWin} />
      <rect x="29" y="12" width="6" height="12" rx="2" class={g.sceneWin} />
      <circle cx="11" cy="31" r="4" class={g.sceneInk} />
      <circle cx="29" cy="31" r="4" class={g.sceneInk} />
    </g>
  ),
  air: (
    // Vẽ mũi máy bay bên trái, rồi lật ngang để bay theo chiều mũi tên (trái → phải).
    <path
      transform="translate(40 0) scale(-1 1)"
      d="M2 22 l14 -2 l8 -14 h4 l-4 14 l10 -1 l3 -5 h3 l-2 7 l2 7 h-3 l-3 -5 l-10 -1 l4 14 h-4 l-8 -14 l-14 -2z"
      class={g.sceneFill}
    />
  ),
  water: (
    <g>
      <rect x="12" y="10" width="14" height="10" rx="2" class={g.sceneWin} />
      <path d="M2 22 h36 l-6 10 h-24z" class={g.sceneFill} />
      <path d="M0 37 q5 -3 10 0 t10 0 t10 0 t10 0" class={g.sceneStroke} />
    </g>
  ),
  carry: (
    <g>
      <g class={g.sceneStroke}>
        <circle cx="13" cy="7" r="5" />
        <path d="M13 12 v14 M13 26 l-6 12 M13 26 l6 12 M13 18 h10" />
      </g>
      <rect x="21" y="12" width="16" height="13" rx="2" class={g.sceneFill} />
    </g>
  ),
  lead: (
    <g class={g.sceneStroke}>
      <circle cx="12" cy="6" r="5" />
      <path d="M12 11 v15 M12 26 l-5 12 M12 26 l5 12 M12 17 l15 6" />
      <circle cx="30" cy="17" r="4" />
      <path d="M30 21 v9 M30 30 l-4 8 M30 30 l4 8" />
    </g>
  ),
  cargo: (
    <g>
      <rect x="2" y="6" width="24" height="22" rx="3" class={g.sceneFill} />
      <path d="M26 13 h7 l5 7 v8 h-12z" class={g.sceneFill} />
      <rect x="28" y="15" width="5" height="5" rx="1" class={g.sceneWin} />
      <circle cx="10" cy="31" r="4" class={g.sceneInk} />
      <circle cx="31" cy="31" r="4" class={g.sceneInk} />
    </g>
  ),
};

/** Toà nhà có cửa (vào trong, ra ngoài, ghé qua): x, y là góc trên trái, w × h là kích thước. */
function building(x: number, y: number, w: number, h: number) {
  const dw = Math.min(26, w / 3);
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="4" class={g.sceneHome} />
      <rect x={x + (w - dw) / 2} y={y + h - 34} width={dw} height="34" rx="2" class={g.sceneFill} />
    </g>
  );
}

/** Ngôi nhà (điểm xuất phát) và lá cờ (đích). */
const HOME = <path d="M26 96 l14 -14 l14 14 v16 h-28z" class={g.sceneHome} />;
const GOAL = (
  <g>
    <path d="M282 112 V66" class={g.sceneStroke} />
    <path d="M282 66 l22 8 l-22 8z" class={g.sceneFill} />
  </g>
);

export function MotionScene({ route, mode }: { route: MotionRoute; mode: MotionMode }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const arrow = `motion-arrow-${uid}`;
  const end = `url(#${arrow})`;
  const icon = (x: number, y: number) => <g transform={`translate(${x} ${y})`}>{ICON[mode]}</g>;
  let body: JSX.Element;
  switch (route) {
    case 'one':
      body = (
        <>
          {HOME}
          {GOAL}
          <path d="M62 100 H266" class={g.scenePath} marker-end={end} />
          {icon(144, 46)}
        </>
      );
      break;
    case 'round':
      body = (
        <>
          {HOME}
          {GOAL}
          <path d="M62 88 Q164 30 266 82" class={g.scenePath} marker-end={end} />
          <path d="M266 104 Q164 150 62 108" class={g.scenePath} marker-end={end} />
          {icon(144, 72)}
        </>
      );
      break;
    case 'habit':
      body = (
        <>
          {HOME}
          {GOAL}
          <path d="M62 80 H266" class={g.scenePath} marker-end={end} />
          <path d="M62 98 H266" class={g.scenePath} marker-end={end} />
          <path d="M62 116 H266" class={g.scenePath} marker-end={end} />
          {icon(144, 28)}
        </>
      );
      break;
    case 'around':
      body = (
        <>
          <rect x="30" y="54" width="260" height="84" rx="30" class={g.sceneArea} />
          <path
            d="M60 112 C 90 60, 130 140, 160 92 S 230 60, 250 104 S 170 132, 120 118"
            class={g.scenePath}
            marker-end={end}
          />
          {icon(196, 14)}
        </>
      );
      break;
    case 'setoff':
      body = (
        <>
          {HOME}
          {GOAL}
          <path d="M62 100 H136" class={g.scenePath} marker-end={end} />
          <path d="M150 100 H266" class={g.scenePathFaint} />
          <path d="M58 58 h-10 M60 70 h-14 M58 82 h-10" class={g.sceneStroke} />
          {icon(66, 46)}
        </>
      );
      break;
    case 'arrive':
      body = (
        <>
          <circle cx="284" cy="90" r="34" class={g.sceneArea} />
          {GOAL}
          <path d="M24 100 H244" class={g.scenePath} marker-end={end} />
          {icon(190, 46)}
        </>
      );
      break;
    case 'leave':
      body = (
        <>
          <circle cx="40" cy="96" r="34" class={g.sceneArea} />
          {HOME}
          <path d="M76 100 H300" class={g.scenePath} marker-end={end} />
          {icon(236, 46)}
        </>
      );
      break;
    case 'enter':
      body = (
        <>
          {building(196, 34, 100, 84)}
          <path d="M24 106 H224" class={g.scenePath} marker-end={end} />
          {icon(104, 52)}
        </>
      );
      break;
    case 'exit':
      body = (
        <>
          {building(24, 34, 100, 84)}
          <path d="M84 106 H296" class={g.scenePath} marker-end={end} />
          {icon(196, 52)}
        </>
      );
      break;
    case 'dropin':
      body = (
        <>
          {HOME}
          {GOAL}
          {building(138, 22, 54, 44)}
          <path
            d="M62 104 H128 C150 104 150 70 165 70 C180 70 180 104 202 104 H266"
            class={g.scenePath}
            marker-end={end}
          />
          {icon(210, 60)}
        </>
      );
      break;
    case 'reach':
      body = (
        <>
          {HOME}
          <path d="M238 60 V118" class={g.sceneStroke} />
          <rect x="228" y="52" width="20" height="14" rx="3" class={g.sceneFill} />
          <path d="M62 100 H230" class={g.scenePath} marker-end={end} />
          <path d="M248 100 H300" class={g.scenePathFaint} />
          {icon(150, 46)}
        </>
      );
      break;
    case 'cross':
      body = (
        <>
          <rect x="128" y="20" width="64" height="126" class={g.sceneArea} />
          <path
            d="M136 40 h48 M136 62 h48 M136 84 h48 M136 106 h48 M136 128 h48"
            class={g.sceneZebra}
          />
          <path d="M40 100 H282" class={g.scenePath} marker-end={end} />
          {icon(232, 46)}
        </>
      );
      break;
    case 'pass':
      body = (
        <>
          {HOME}
          {GOAL}
          {building(130, 22, 64, 56)}
          <path d="M62 104 H266" class={g.scenePath} marker-end={end} />
          {icon(214, 86)}
        </>
      );
      break;
    case 'circle':
      body = (
        <>
          {HOME}
          {GOAL}
          <circle cx="164" cy="100" r="22" class={g.sceneArea} />
          <rect x="150" y="86" width="28" height="28" rx="4" class={g.sceneFill} />
          <path d="M62 100 H120 C120 50 208 50 208 100 H266" class={g.scenePath} marker-end={end} />
          {icon(144, 12)}
        </>
      );
      break;
    case 'approach':
      body = (
        <>
          {building(222, 34, 74, 84)}
          <path d="M24 106 H200" class={g.scenePathFaint} />
          <path d="M120 106 H204" class={g.scenePath} marker-end={end} />
          {icon(140, 52)}
        </>
      );
      break;
    case 'away':
      body = (
        <>
          {building(24, 34, 74, 84)}
          <path d="M108 106 H196" class={g.scenePath} marker-end={end} />
          <path d="M210 106 H300" class={g.scenePathFaint} />
          {icon(156, 52)}
        </>
      );
      break;
    case 'gather':
      body = (
        <>
          <circle cx="160" cy="96" r="26" class={g.sceneArea} />
          <path d="M30 40 L134 84" class={g.scenePath} marker-end={end} />
          <path d="M290 40 L186 84" class={g.scenePath} marker-end={end} />
          <path d="M30 134 L132 106" class={g.scenePath} marker-end={end} />
          <path d="M290 134 L188 106" class={g.scenePath} marker-end={end} />
          {icon(146, 6)}
        </>
      );
      break;
    case 'scatter':
      body = (
        <>
          <circle cx="160" cy="96" r="26" class={g.sceneArea} />
          <path d="M134 84 L36 42" class={g.scenePath} marker-end={end} />
          <path d="M186 84 L284 42" class={g.scenePath} marker-end={end} />
          <path d="M132 106 L36 132" class={g.scenePath} marker-end={end} />
          <path d="M188 106 L284 132" class={g.scenePath} marker-end={end} />
          {icon(146, 6)}
        </>
      );
      break;
  }
  return (
    <svg class={g.scene} viewBox="0 0 320 150" aria-hidden="true" focusable="false">
      <defs>
        <marker
          id={arrow}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="5"
          markerHeight="5"
          orient="auto-start-reverse"
        >
          <path d="M0 0 L10 5 L0 10 z" class={g.sceneArrow} />
        </marker>
      </defs>
      {body}
    </svg>
  );
}
