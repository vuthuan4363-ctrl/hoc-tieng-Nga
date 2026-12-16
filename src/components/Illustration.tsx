/**
 * Minh hoạ SVG phẳng tự vẽ (DESIGN.md mục 5): một hướng sáng (trên-trái), gradient hai màu gần nhau,
 * mỗi hình dưới 8 KB, chỉ để trang trí (aria-hidden). Không dùng ảnh chụp, cờ hay biểu tượng chính trị.
 */
import type { JSX } from 'preact';

export type IllustrationName =
  'dome' | 'alphabet' | 'family' | 'cafe' | 'station' | 'school' | 'winter' | 'food' | 'city';

/** Bầu trời + mặt đất dùng chung. */
function Sky({
  id,
  top = '#3D5BF0',
  bottom = '#7A8CFF',
}: {
  id: string;
  top?: string;
  bottom?: string;
}) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color={top} />
          <stop offset="1" stop-color={bottom} />
        </linearGradient>
        <linearGradient id={`${id}-red`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#FF5A64" />
          <stop offset="1" stop-color="#C1121F" />
        </linearGradient>
        <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#FFD873" />
          <stop offset="1" stop-color="#F2A900" />
        </linearGradient>
      </defs>
      <rect width="400" height="320" fill={`url(#${id}-sky)`} />
    </>
  );
}

const ART: Record<IllustrationName, (id: string) => JSX.Element> = {
  /** Mái vòm (trang chủ). */
  dome: (id) => (
    <>
      <Sky id={id} />
      <circle cx="320" cy="70" r="34" fill="#FFE59A" opacity=".9" />
      <path d="M0 250 Q100 225 200 245 T400 235 V320 H0z" fill="#5670F5" opacity=".6" />
      <g fill="#E9EDFF">
        <rect x="60" y="170" width="70" height="110" />
        <rect x="150" y="140" width="96" height="140" />
        <rect x="262" y="180" width="64" height="100" />
      </g>
      <g fill="#C9D1FF">
        <rect x="60" y="170" width="18" height="110" />
        <rect x="150" y="140" width="22" height="140" />
        <rect x="262" y="180" width="16" height="100" />
      </g>
      <g fill="#2D4BE0" opacity=".55">
        <rect x="90" y="200" width="12" height="20" rx="6" />
        <rect x="185" y="175" width="12" height="22" rx="6" />
        <rect x="210" y="175" width="12" height="22" rx="6" />
        <rect x="185" y="215" width="12" height="22" rx="6" />
        <rect x="210" y="215" width="12" height="22" rx="6" />
        <rect x="290" y="210" width="12" height="20" rx="6" />
      </g>
      <path d="M95 170 C60 150 72 118 95 100 C118 118 130 150 95 170z" fill={`url(#${id}-red)`} />
      <path
        d="M198 140 C150 112 166 66 198 40 C230 66 246 112 198 140z"
        fill={`url(#${id}-gold)`}
      />
      <path
        d="M294 180 C266 162 274 136 294 120 C314 136 322 162 294 180z"
        fill={`url(#${id}-red)`}
      />
      <g stroke="#FFE59A" stroke-width="3" stroke-linecap="round">
        <path d="M95 100V84M88 90h14M198 40V18M190 26h16M294 120V104M287 110h14" />
      </g>
      <path d="M0 280 H400 V320 H0z" fill="#1F36B8" />
    </>
  ),
  /** Chữ cái Kirin (nhập môn A0). */
  alphabet: (id) => (
    <>
      <Sky id={id} />
      <circle cx="330" cy="60" r="26" fill="#FFE59A" opacity=".85" />
      <g transform="rotate(-8 120 170)">
        <rect x="56" y="100" width="120" height="130" rx="22" fill="#E9EDFF" />
        <rect x="56" y="100" width="26" height="130" rx="13" fill="#C9D1FF" />
        <path
          d="M96 200 L116 130 L136 200 M104 176 H128"
          stroke="#2D4BE0"
          stroke-width="12"
          fill="none"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
      <g transform="rotate(6 270 160)">
        <rect x="210" y="92" width="120" height="130" rx="22" fill={`url(#${id}-gold)`} />
        <path
          d="M296 196 V122 H262 C246 122 238 132 238 144 C238 156 246 166 262 166 H296 M262 166 L238 196"
          stroke="#fff"
          stroke-width="12"
          fill="none"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
      <circle cx="200" cy="256" r="22" fill={`url(#${id}-red)`} />
      <path d="M0 282 H400 V320 H0z" fill="#1F36B8" />
    </>
  ),
  /** Gia đình: ngôi nhà gỗ và ba người. */
  family: (id) => (
    <>
      <Sky id={id} top="#4D66F2" bottom="#93A2FF" />
      <circle cx="70" cy="64" r="28" fill="#FFE59A" opacity=".9" />
      <path d="M200 70 L300 140 H100z" fill={`url(#${id}-red)`} />
      <rect x="116" y="140" width="168" height="120" fill="#E9EDFF" />
      <rect x="116" y="140" width="30" height="120" fill="#C9D1FF" />
      <rect x="182" y="190" width="40" height="70" rx="6" fill="#2D4BE0" opacity=".7" />
      <rect x="236" y="160" width="32" height="30" rx="6" fill="#FFD873" />
      <rect x="140" y="160" width="32" height="30" rx="6" fill="#FFD873" />
      <g fill="#1F36B8">
        <circle cx="60" cy="214" r="13" />
        <rect x="46" y="230" width="28" height="44" rx="12" />
        <circle cx="340" cy="208" r="14" />
        <rect x="325" y="225" width="30" height="50" rx="12" />
        <circle cx="306" cy="236" r="10" fill={`url(#${id}-gold)`} />
        <rect x="296" y="248" width="20" height="28" rx="9" fill={`url(#${id}-gold)`} />
      </g>
      <path d="M0 270 H400 V320 H0z" fill="#1F36B8" />
    </>
  ),
  /** Quán cà phê: cốc và ấm samovar cách điệu. */
  cafe: (id) => (
    <>
      <Sky id={id} top="#3D5BF0" bottom="#8193FF" />
      <rect x="40" y="220" width="320" height="16" rx="8" fill="#E9EDFF" />
      <path d="M150 100 h100 l-10 30 h-80z" fill={`url(#${id}-gold)`} />
      <rect x="146" y="130" width="108" height="90" rx="30" fill={`url(#${id}-gold)`} />
      <rect x="186" y="80" width="28" height="22" rx="8" fill="#F2A900" />
      <path
        d="M254 160 q34 4 34 30"
        stroke="#F2A900"
        stroke-width="10"
        fill="none"
        stroke-linecap="round"
      />
      <rect x="168" y="150" width="64" height="40" rx="12" fill="#FFF4D6" opacity=".55" />
      <path
        d="M70 170 h56 v40 a14 14 0 0 1 -14 14 h-28 a14 14 0 0 1 -14 -14z"
        fill={`url(#${id}-red)`}
      />
      <path d="M126 180 q18 2 16 18 q-2 14 -16 14" stroke="#C1121F" stroke-width="7" fill="none" />
      <g stroke="#FFE59A" stroke-width="4" stroke-linecap="round" fill="none" opacity=".9">
        <path d="M86 150 q-8 -12 0 -24 M104 150 q-8 -12 0 -24" />
      </g>
      <circle cx="312" cy="196" r="22" fill="#E9EDFF" />
      <circle cx="312" cy="196" r="12" fill="#C9D1FF" />
      <path d="M0 236 H400 V320 H0z" fill="#1F36B8" />
    </>
  ),
  /** Nhà ga: tàu hoả và sân ga. */
  station: (id) => (
    <>
      <Sky id={id} />
      <circle cx="322" cy="62" r="26" fill="#FFE59A" opacity=".9" />
      <path d="M40 120 h200 v40 h-200z" fill="#C9D1FF" />
      <path d="M30 120 L140 80 L250 120z" fill={`url(#${id}-red)`} />
      <rect x="128" y="96" width="24" height="16" rx="4" fill="#FFE59A" />
      <rect x="40" y="160" width="200" height="60" fill="#E9EDFF" />
      <rect x="60" y="172" width="26" height="48" rx="6" fill="#2D4BE0" opacity=".6" />
      <rect x="110" y="172" width="26" height="48" rx="6" fill="#2D4BE0" opacity=".6" />
      <rect x="160" y="172" width="26" height="48" rx="6" fill="#2D4BE0" opacity=".6" />
      <rect x="150" y="200" width="230" height="56" rx="18" fill={`url(#${id}-gold)`} />
      <rect x="172" y="212" width="40" height="22" rx="6" fill="#FFF4D6" />
      <rect x="226" y="212" width="40" height="22" rx="6" fill="#FFF4D6" />
      <rect x="280" y="212" width="40" height="22" rx="6" fill="#FFF4D6" />
      <circle cx="190" cy="258" r="10" fill="#111726" />
      <circle cx="340" cy="258" r="10" fill="#111726" />
      <path d="M0 266 H400 V320 H0z" fill="#1F36B8" />
      <path d="M0 280 H400" stroke="#C9D1FF" stroke-width="4" />
    </>
  ),
  /** Trường học: toà nhà có tháp và quyển sách. */
  school: (id) => (
    <>
      <Sky id={id} top="#4D66F2" bottom="#8C9CFF" />
      <rect x="70" y="130" width="260" height="140" fill="#E9EDFF" />
      <rect x="70" y="130" width="40" height="140" fill="#C9D1FF" />
      <rect x="170" y="80" width="60" height="60" fill="#E9EDFF" />
      <path d="M160 82 L200 44 L240 82z" fill={`url(#${id}-red)`} />
      <circle cx="200" cy="108" r="14" fill="#FFD873" />
      <g fill="#2D4BE0" opacity=".55">
        <rect x="128" y="160" width="22" height="30" rx="4" />
        <rect x="170" y="160" width="22" height="30" rx="4" />
        <rect x="212" y="160" width="22" height="30" rx="4" />
        <rect x="254" y="160" width="22" height="30" rx="4" />
        <rect x="128" y="210" width="22" height="30" rx="4" />
        <rect x="254" y="210" width="22" height="30" rx="4" />
      </g>
      <rect x="180" y="214" width="40" height="56" rx="6" fill={`url(#${id}-gold)`} />
      <path d="M0 270 H400 V320 H0z" fill="#1F36B8" />
    </>
  ),
  /** Mùa đông: tuyết, cây thông, mái vòm phủ tuyết. */
  winter: (id) => (
    <>
      <Sky id={id} top="#2D4BE0" bottom="#6F86FF" />
      <g fill="#E9EDFF" opacity=".85">
        <circle cx="40" cy="40" r="4" />
        <circle cx="120" cy="70" r="3" />
        <circle cx="210" cy="30" r="4" />
        <circle cx="300" cy="80" r="3" />
        <circle cx="360" cy="36" r="4" />
        <circle cx="260" cy="130" r="3" />
        <circle cx="80" cy="130" r="3" />
      </g>
      <path d="M90 250 L130 150 L170 250z" fill="#1F36B8" />
      <path d="M110 200 L130 150 L150 200z" fill="#E9EDFF" opacity=".8" />
      <rect x="220" y="170" width="100" height="90" fill="#E9EDFF" />
      <rect x="220" y="170" width="24" height="90" fill="#C9D1FF" />
      <path
        d="M270 170 C230 146 242 112 270 92 C298 112 310 146 270 170z"
        fill={`url(#${id}-gold)`}
      />
      <path
        d="M244 140 C252 116 262 104 270 92 C278 104 288 116 296 140 C280 132 260 132 244 140z"
        fill="#fff"
      />
      <path d="M0 250 Q100 230 200 250 T400 245 V320 H0z" fill="#fff" />
      <path d="M0 270 Q120 258 240 272 T400 268 V320 H0z" fill="#E9EDFF" />
    </>
  ),
  /** Ẩm thực: bánh blin, bát súp. */
  food: (id) => (
    <>
      <Sky id={id} top="#4D66F2" bottom="#9AA8FF" />
      <ellipse cx="200" cy="236" rx="170" ry="26" fill="#E9EDFF" />
      <ellipse cx="130" cy="206" rx="78" ry="22" fill={`url(#${id}-gold)`} />
      <ellipse cx="130" cy="196" rx="78" ry="22" fill="#FFD873" />
      <ellipse cx="130" cy="186" rx="78" ry="22" fill={`url(#${id}-gold)`} />
      <circle cx="130" cy="180" r="12" fill="#C1121F" />
      <path d="M220 170 h120 a60 60 0 0 1 -120 0z" fill={`url(#${id}-red)`} />
      <ellipse cx="280" cy="170" rx="60" ry="12" fill="#FF8A93" />
      <g stroke="#FFE59A" stroke-width="4" stroke-linecap="round" fill="none">
        <path d="M262 150 q-8 -14 0 -28 M282 150 q-8 -14 0 -28 M302 150 q-8 -14 0 -28" />
      </g>
      <path d="M0 262 H400 V320 H0z" fill="#1F36B8" />
    </>
  ),
  /** Thành phố: nhà cao tầng và đường đi. */
  city: (id) => (
    <>
      <Sky id={id} />
      <circle cx="80" cy="60" r="26" fill="#FFE59A" opacity=".9" />
      <g fill="#E9EDFF">
        <rect x="40" y="150" width="60" height="120" />
        <rect x="110" y="110" width="70" height="160" />
        <rect x="190" y="160" width="50" height="110" />
        <rect x="250" y="90" width="70" height="180" />
        <rect x="330" y="140" width="50" height="130" />
      </g>
      <g fill="#C9D1FF">
        <rect x="40" y="150" width="14" height="120" />
        <rect x="110" y="110" width="16" height="160" />
        <rect x="250" y="90" width="16" height="180" />
      </g>
      <g fill="#2D4BE0" opacity=".5">
        <rect x="134" y="130" width="12" height="14" rx="3" />
        <rect x="156" y="130" width="12" height="14" rx="3" />
        <rect x="134" y="160" width="12" height="14" rx="3" />
        <rect x="156" y="160" width="12" height="14" rx="3" />
        <rect x="274" y="110" width="12" height="14" rx="3" />
        <rect x="296" y="110" width="12" height="14" rx="3" />
        <rect x="274" y="140" width="12" height="14" rx="3" />
        <rect x="296" y="140" width="12" height="14" rx="3" />
      </g>
      <path d="M265 90 C252 80 254 66 265 58 C276 66 278 80 265 90z" fill={`url(#${id}-red)`} />
      <path d="M0 270 H400 V320 H0z" fill="#1F36B8" />
      <path
        d="M20 296 h60 M120 296 h60 M220 296 h60 M320 296 h60"
        stroke="#FFD873"
        stroke-width="5"
        stroke-linecap="round"
      />
    </>
  ),
};

/** Chọn minh hoạ theo chủ điểm của Unit (từ khoá trong topics), mặc định là mái vòm. */
export function illustrationFor(topics: string[], level?: string): IllustrationName {
  const t = topics.join(' ').toLowerCase();
  const rules: [RegExp, IllustrationName][] = [
    [/gia đình|family|người thân/, 'family'],
    [/cà phê|quán|nhà hàng|kafe|café/, 'cafe'],
    [/ẩm thực|món ăn|đồ ăn|mua sắm|cửa hàng/, 'food'],
    [/ga|tàu|đi lại|giao thông|đường|hỏi đường/, 'station'],
    [/trường|học tập|ngôn ngữ|lớp/, 'school'],
    [/mùa|thời tiết|đông|tuyết/, 'winter'],
    [/thành phố|ở đâu|địa điểm/, 'city'],
    [/chữ cái|ngữ âm|phát âm|chữ viết/, 'alphabet'],
  ];
  for (const [re, name] of rules) if (re.test(t)) return name;
  return level === 'a0' ? 'alphabet' : 'dome';
}

export function Illustration({ name, class: c }: { name: IllustrationName; class?: string }) {
  // Trùng id giữa hai hình cùng loại không sao: định nghĩa gradient giống hệt nhau.
  const id = `il-${name}`;
  return (
    <svg
      class={c}
      viewBox="0 0 400 320"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
    >
      {ART[name](id)}
    </svg>
  );
}
