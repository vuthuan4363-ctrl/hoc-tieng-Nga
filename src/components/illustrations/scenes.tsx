/**
 * Bộ minh hoạ SVG phẳng tự vẽ (DESIGN.md mục 5): một hướng sáng (trên-trái), gradient hai màu gần nhau,
 * mỗi hình dưới 8 KB, chỉ để trang trí (aria-hidden). Không dùng ảnh chụp, cờ, chữ thập đỏ hay biểu tượng
 * chính trị. Cả bộ nằm trong một chunk tải lười (`Illustration.tsx` nạp khi cần).
 */
import type { JSX } from 'preact';
import type { ArtName } from '../../../content/schema';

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

const ART: Record<ArtName, (id: string) => JSX.Element> = {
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
  /** Chợ: hai sạp có mái che, rổ quả, cân. */
  market: (id) => (
    <>
      <Sky id={id} top="#4D66F2" bottom="#93A2FF" />
      <circle cx="330" cy="58" r="24" fill="#FFE59A" opacity=".9" />
      <rect x="40" y="150" width="150" height="100" fill="#E9EDFF" />
      <rect x="210" y="150" width="150" height="100" fill="#E9EDFF" />
      <path d="M30 120 h170 l-10 34 h-150z" fill={`url(#${id}-red)`} />
      <path d="M200 120 h170 l-10 34 h-150z" fill={`url(#${id}-gold)`} />
      <g fill="#fff" opacity=".55">
        <path d="M64 120 h20 l-4 34 h-20z M118 120 h20 l-4 34 h-20z" />
        <path d="M234 120 h20 l-4 34 h-20z M288 120 h20 l-4 34 h-20z" />
      </g>
      <ellipse cx="115" cy="200" rx="56" ry="14" fill="#C9D1FF" />
      <g>
        <circle cx="88" cy="190" r="13" fill="#C1121F" />
        <circle cx="114" cy="186" r="13" fill="#F2A900" />
        <circle cx="140" cy="190" r="13" fill="#FF5A64" />
        <circle cx="101" cy="176" r="12" fill="#FFD873" />
        <circle cx="127" cy="174" r="12" fill="#E63946" />
      </g>
      <path d="M250 214 h80 l-10 26 h-60z" fill="#2D4BE0" opacity=".7" />
      <rect x="286" y="180" width="8" height="34" fill="#2D4BE0" opacity=".7" />
      <ellipse cx="290" cy="178" rx="34" ry="7" fill="#1F36B8" />
      <path d="M0 250 H400 V320 H0z" fill="#1F36B8" />
    </>
  ),
  /** Thiên nhiên: rừng bạch dương, đồi và dòng sông. */
  nature: (id) => (
    <>
      <Sky id={id} top="#3D5BF0" bottom="#A3B0FF" />
      <circle cx="300" cy="70" r="30" fill="#FFE59A" opacity=".9" />
      <path d="M0 200 Q90 150 190 190 T400 170 V320 H0z" fill="#5670F5" opacity=".7" />
      <path d="M0 236 Q120 212 240 236 T400 226 V320 H0z" fill="#1F36B8" />
      <path d="M150 320 Q190 280 240 270 T330 236" stroke="#C9D1FF" stroke-width="18" fill="none" />
      <g fill="#fff">
        <rect x="60" y="120" width="12" height="130" rx="6" />
        <rect x="100" y="100" width="12" height="150" rx="6" />
        <rect x="350" y="130" width="12" height="110" rx="6" />
      </g>
      <g fill="#111726">
        <rect x="60" y="150" width="7" height="4" rx="2" />
        <rect x="65" y="190" width="7" height="4" rx="2" />
        <rect x="100" y="132" width="8" height="4" rx="2" />
        <rect x="104" y="176" width="8" height="4" rx="2" />
        <rect x="350" y="170" width="7" height="4" rx="2" />
      </g>
      <g fill={`url(#${id}-gold)`}>
        <ellipse cx="66" cy="112" rx="30" ry="26" />
        <ellipse cx="106" cy="92" rx="32" ry="28" />
        <ellipse cx="356" cy="120" rx="28" ry="24" />
      </g>
    </>
  ),
  /** Chào hỏi: hai người vẫy tay, bóng thoại. */
  greeting: (id) => (
    <>
      <Sky id={id} />
      <rect x="150" y="50" width="110" height="64" rx="22" fill="#E9EDFF" />
      <path d="M180 112 l-8 22 l26 -22z" fill="#E9EDFF" />
      <g fill="#2D4BE0">
        <circle cx="180" cy="82" r="8" />
        <circle cx="205" cy="82" r="8" />
        <circle cx="230" cy="82" r="8" />
      </g>
      <circle cx="130" cy="160" r="26" fill="#FFD873" />
      <rect x="100" y="190" width="60" height="90" rx="26" fill={`url(#${id}-red)`} />
      <path d="M100 210 L70 160" stroke="#C1121F" stroke-width="16" stroke-linecap="round" />
      <circle cx="68" cy="152" r="11" fill="#FFD873" />
      <circle cx="280" cy="166" r="24" fill="#FFD873" />
      <rect x="252" y="194" width="56" height="86" rx="24" fill={`url(#${id}-gold)`} />
      <path d="M308 212 L338 168" stroke="#F2A900" stroke-width="15" stroke-linecap="round" />
      <circle cx="340" cy="160" r="10" fill="#FFD873" />
      <path d="M0 280 H400 V320 H0z" fill="#1F36B8" />
    </>
  ),
  /** Đồ dùng: bàn học, đèn, vở, bút, cốc. */
  desk: (id) => (
    <>
      <Sky id={id} top="#4D66F2" bottom="#8C9CFF" />
      <rect x="40" y="200" width="320" height="18" rx="6" fill="#E9EDFF" />
      <rect x="60" y="218" width="14" height="70" fill="#C9D1FF" />
      <rect x="326" y="218" width="14" height="70" fill="#C9D1FF" />
      <path
        d="M90 196 L90 110 L140 80"
        stroke="#1F36B8"
        stroke-width="8"
        fill="none"
        stroke-linecap="round"
      />
      <path d="M120 70 l50 20 l-20 30 l-50 -20z" fill={`url(#${id}-gold)`} />
      <ellipse cx="90" cy="198" rx="26" ry="6" fill="#1F36B8" />
      <path d="M150 140 l42 -6 v24 l-42 6z" fill="#FFE59A" opacity=".4" />
      <rect x="170" y="166" width="90" height="34" rx="4" fill={`url(#${id}-red)`} />
      <rect x="176" y="160" width="80" height="8" rx="3" fill="#fff" />
      <path d="M270 190 l60 -40" stroke="#2D4BE0" stroke-width="7" stroke-linecap="round" />
      <rect x="292" y="166" width="36" height="34" rx="8" fill="#fff" />
      <path d="M328 174 q12 2 10 14 q-2 8 -10 8" stroke="#fff" stroke-width="5" fill="none" />
      <path d="M0 288 H400 V320 H0z" fill="#1F36B8" />
    </>
  ),
  /** Nơi ở: toà chung cư nhiều tầng, cây và đèn đường. */
  home: (id) => (
    <>
      <Sky id={id} top="#2D4BE0" bottom="#7A8CFF" />
      <circle cx="70" cy="60" r="20" fill="#FFE59A" opacity=".9" />
      <rect x="120" y="70" width="180" height="210" fill="#E9EDFF" />
      <rect x="120" y="70" width="34" height="210" fill="#C9D1FF" />
      <g fill="#2D4BE0" opacity=".5">
        <rect x="170" y="90" width="22" height="20" rx="3" />
        <rect x="210" y="90" width="22" height="20" rx="3" />
        <rect x="250" y="90" width="22" height="20" rx="3" />
        <rect x="170" y="130" width="22" height="20" rx="3" />
        <rect x="250" y="130" width="22" height="20" rx="3" />
        <rect x="210" y="170" width="22" height="20" rx="3" />
        <rect x="250" y="170" width="22" height="20" rx="3" />
        <rect x="170" y="210" width="22" height="20" rx="3" />
      </g>
      <g fill="#FFD873">
        <rect x="210" y="130" width="22" height="20" rx="3" />
        <rect x="170" y="170" width="22" height="20" rx="3" />
        <rect x="250" y="210" width="22" height="20" rx="3" />
      </g>
      <rect x="200" y="244" width="40" height="36" rx="4" fill={`url(#${id}-red)`} />
      <rect x="336" y="200" width="10" height="80" fill="#1F36B8" />
      <circle cx="341" cy="180" r="34" fill={`url(#${id}-gold)`} />
      <path d="M0 280 H400 V320 H0z" fill="#1F36B8" />
    </>
  ),
  /** Buổi sáng: cửa sổ mặt trời mọc, đồng hồ báo thức, cốc trà. */
  morning: (id) => (
    <>
      <Sky id={id} top="#4D66F2" bottom="#B4BEFF" />
      <rect x="40" y="40" width="190" height="170" rx="12" fill="#E9EDFF" />
      <rect x="52" y="52" width="166" height="146" rx="6" fill="#FFE8B0" />
      <circle cx="135" cy="198" r="50" fill={`url(#${id}-gold)`} />
      <rect x="52" y="190" width="166" height="8" fill="#FFE8B0" />
      <path d="M135 52 V198 M52 125 H218" stroke="#E9EDFF" stroke-width="8" />
      <rect x="20" y="230" width="360" height="16" rx="8" fill="#E9EDFF" />
      <circle cx="290" cy="190" r="36" fill={`url(#${id}-red)`} />
      <circle cx="290" cy="190" r="26" fill="#fff" />
      <path
        d="M290 172 V190 L302 198"
        stroke="#1F36B8"
        stroke-width="5"
        stroke-linecap="round"
        fill="none"
      />
      <circle cx="266" cy="156" r="10" fill="#C1121F" />
      <circle cx="314" cy="156" r="10" fill="#C1121F" />
      <rect x="160" y="196" width="40" height="34" rx="8" fill="#fff" />
      <g stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".9">
        <path d="M172 186 q-6 -10 0 -20 M188 186 q-6 -10 0 -20" />
      </g>
      <path d="M0 246 H400 V320 H0z" fill="#1F36B8" />
    </>
  ),
  /** Ngôn ngữ: hai bóng thoại, một mang chữ Я, một mang chữ A. */
  speech: (id) => (
    <>
      <Sky id={id} />
      <rect x="50" y="70" width="160" height="120" rx="30" fill="#E9EDFF" />
      <path d="M90 186 l-14 40 l46 -40z" fill="#E9EDFF" />
      <path
        d="M150 166 V96 H120 C104 96 96 106 96 118 C96 130 104 140 120 140 H150 M120 140 L96 166"
        stroke="#2D4BE0"
        stroke-width="11"
        fill="none"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <rect x="200" y="120" width="150" height="110" rx="30" fill={`url(#${id}-gold)`} />
      <path d="M310 226 l14 36 l-44 -36z" fill="#F2A900" />
      <path
        d="M250 206 L275 140 L300 206 M259 184 H291"
        stroke="#fff"
        stroke-width="11"
        fill="none"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <circle cx="340" cy="70" r="16" fill={`url(#${id}-red)`} />
      <path d="M0 280 H400 V320 H0z" fill="#1F36B8" />
    </>
  ),
  /** Cửa hàng: mặt tiền có mái sọc, giỏ hàng. */
  shop: (id) => (
    <>
      <Sky id={id} top="#3D5BF0" bottom="#8C9CFF" />
      <rect x="60" y="120" width="280" height="160" fill="#E9EDFF" />
      <path d="M50 90 h300 v40 h-300z" fill={`url(#${id}-red)`} />
      <g fill="#fff">
        <path d="M86 90 h28 v40 h-28z M146 90 h28 v40 h-28z M206 90 h28 v40 h-28z M266 90 h28 v40 h-28z" />
      </g>
      <path
        d="M50 130 q18 14 36 0 q18 14 36 0 q18 14 36 0 q18 14 36 0 q18 14 36 0 q18 14 36 0 q18 14 36 0 q18 14 36 0z"
        fill="#C1121F"
      />
      <rect x="86" y="160" width="110" height="80" rx="6" fill="#2D4BE0" opacity=".55" />
      <rect x="230" y="170" width="70" height="110" rx="6" fill={`url(#${id}-gold)`} />
      <circle cx="288" cy="226" r="5" fill="#fff" />
      <g fill="#FFD873">
        <circle cx="116" cy="210" r="10" />
        <circle cx="140" cy="214" r="10" />
        <circle cx="164" cy="208" r="10" />
      </g>
      <path d="M0 280 H400 V320 H0z" fill="#1F36B8" />
    </>
  ),
  /** Giờ giấc: mặt đồng hồ lớn và tờ lịch. */
  clock: (id) => (
    <>
      <Sky id={id} top="#2D4BE0" bottom="#8193FF" />
      <circle cx="160" cy="160" r="96" fill={`url(#${id}-gold)`} />
      <circle cx="160" cy="160" r="80" fill="#fff" />
      <g fill="#1F36B8">
        <rect x="156" y="88" width="8" height="16" rx="3" />
        <rect x="156" y="216" width="8" height="16" rx="3" />
        <rect x="88" y="156" width="16" height="8" rx="3" />
        <rect x="216" y="156" width="16" height="8" rx="3" />
      </g>
      <path
        d="M160 160 V112 M160 160 L196 178"
        stroke="#1F36B8"
        stroke-width="8"
        stroke-linecap="round"
      />
      <circle cx="160" cy="160" r="8" fill="#C1121F" />
      <rect x="270" y="110" width="96" height="110" rx="12" fill="#E9EDFF" />
      <rect x="270" y="110" width="96" height="30" rx="12" fill={`url(#${id}-red)`} />
      <rect x="270" y="128" width="96" height="12" fill="#C1121F" />
      <g fill="#2D4BE0" opacity=".6">
        <rect x="286" y="156" width="14" height="12" rx="3" />
        <rect x="311" y="156" width="14" height="12" rx="3" />
        <rect x="336" y="156" width="14" height="12" rx="3" />
        <rect x="286" y="182" width="14" height="12" rx="3" />
        <rect x="336" y="182" width="14" height="12" rx="3" />
      </g>
      <rect x="311" y="182" width="14" height="12" rx="3" fill="#F2A900" />
      <path d="M0 280 H400 V320 H0z" fill="#1F36B8" />
    </>
  ),
  /** Giải trí cuối tuần: công viên, ghế băng, diều. */
  leisure: (id) => (
    <>
      <Sky id={id} top="#3D5BF0" bottom="#A3B0FF" />
      <circle cx="80" cy="70" r="26" fill="#FFE59A" opacity=".9" />
      <path d="M270 60 l40 30 l-30 40 l-40 -30z" fill={`url(#${id}-red)`} />
      <path
        d="M280 130 q-20 40 -60 60 q-30 16 -50 50"
        stroke="#E9EDFF"
        stroke-width="3"
        fill="none"
      />
      <path d="M0 230 Q140 210 260 232 T400 226 V320 H0z" fill="#5670F5" />
      <rect x="320" y="170" width="14" height="80" fill="#1F36B8" />
      <circle cx="327" cy="160" r="40" fill={`url(#${id}-gold)`} />
      <rect x="70" y="224" width="140" height="12" rx="4" fill="#E9EDFF" />
      <rect x="70" y="200" width="140" height="10" rx="4" fill="#E9EDFF" />
      <rect x="84" y="236" width="10" height="34" fill="#C9D1FF" />
      <rect x="186" y="236" width="10" height="34" fill="#C9D1FF" />
      <path d="M0 270 H400 V320 H0z" fill="#1F36B8" />
    </>
  ),
  /** Ký túc xá: giường tầng và chìa khoá phòng. */
  dorm: (id) => (
    <>
      <Sky id={id} top="#4D66F2" bottom="#93A2FF" />
      <g fill="#E9EDFF">
        <rect x="60" y="80" width="12" height="200" rx="4" />
        <rect x="228" y="80" width="12" height="200" rx="4" />
      </g>
      <rect x="66" y="128" width="168" height="18" rx="6" fill="#C9D1FF" />
      <rect x="66" y="226" width="168" height="18" rx="6" fill="#C9D1FF" />
      <rect x="74" y="110" width="150" height="20" rx="8" fill={`url(#${id}-red)`} />
      <rect x="74" y="208" width="150" height="20" rx="8" fill={`url(#${id}-gold)`} />
      <rect x="80" y="100" width="40" height="14" rx="6" fill="#fff" />
      <rect x="80" y="198" width="40" height="14" rx="6" fill="#fff" />
      <path
        d="M240 100 h20 M240 130 h20 M240 160 h20 M240 190 h20"
        stroke="#E9EDFF"
        stroke-width="6"
      />
      <circle cx="320" cy="130" r="26" fill="none" stroke={`url(#${id}-gold)`} stroke-width="12" />
      <path
        d="M320 156 V230 M320 196 h20 M320 216 h16"
        stroke="#F2A900"
        stroke-width="12"
        stroke-linecap="round"
      />
      <path d="M0 280 H400 V320 H0z" fill="#1F36B8" />
    </>
  ),
  /** Phương tiện: xe buýt và biển trạm dừng. */
  bus: (id) => (
    <>
      <Sky id={id} />
      <circle cx="330" cy="62" r="24" fill="#FFE59A" opacity=".9" />
      <rect x="40" y="130" width="250" height="110" rx="22" fill={`url(#${id}-gold)`} />
      <g fill="#E9EDFF">
        <rect x="62" y="148" width="46" height="40" rx="6" />
        <rect x="120" y="148" width="46" height="40" rx="6" />
        <rect x="178" y="148" width="46" height="40" rx="6" />
      </g>
      <rect x="236" y="148" width="36" height="78" rx="6" fill="#2D4BE0" opacity=".6" />
      <rect x="40" y="200" width="250" height="10" fill="#F2A900" />
      <circle cx="96" cy="244" r="18" fill="#111726" />
      <circle cx="96" cy="244" r="7" fill="#C9D1FF" />
      <circle cx="240" cy="244" r="18" fill="#111726" />
      <circle cx="240" cy="244" r="7" fill="#C9D1FF" />
      <rect x="336" y="120" width="8" height="140" fill="#E9EDFF" />
      <circle cx="340" cy="114" r="24" fill={`url(#${id}-red)`} />
      <rect x="328" y="108" width="24" height="12" rx="3" fill="#fff" />
      <path d="M0 260 H400 V320 H0z" fill="#1F36B8" />
      <path
        d="M20 290 h60 M120 290 h60 M220 290 h60 M320 290 h60"
        stroke="#FFD873"
        stroke-width="5"
        stroke-linecap="round"
      />
    </>
  ),
  /** Sách: chồng sách và cuốn sách mở. */
  books: (id) => (
    <>
      <Sky id={id} top="#4D66F2" bottom="#9AA8FF" />
      <rect x="50" y="230" width="150" height="30" rx="6" fill={`url(#${id}-red)`} />
      <rect x="62" y="200" width="130" height="30" rx="6" fill="#E9EDFF" />
      <rect x="56" y="170" width="140" height="30" rx="6" fill={`url(#${id}-gold)`} />
      <g fill="#fff" opacity=".6">
        <rect x="70" y="240" width="60" height="6" rx="3" />
        <rect x="70" y="180" width="60" height="6" rx="3" />
      </g>
      <rect x="62" y="210" width="40" height="6" rx="3" fill="#2D4BE0" opacity=".5" />
      <path
        d="M220 140 q60 -20 80 10 q20 -30 80 -10 v120 q-60 -20 -80 10 q-20 -30 -80 -10z"
        fill="#E9EDFF"
      />
      <path d="M300 150 v120" stroke="#C9D1FF" stroke-width="4" />
      <g stroke="#2D4BE0" stroke-width="5" stroke-linecap="round" opacity=".5">
        <path d="M238 168 h44 M238 188 h44 M238 208 h36 M318 168 h44 M318 188 h44 M318 208 h30" />
      </g>
      <circle cx="90" cy="80" r="22" fill="#FFE59A" opacity=".9" />
      <path d="M0 260 H400 V320 H0z" fill="#1F36B8" />
    </>
  ),
  /** Sở thích: cây đàn ghi-ta và quả bóng. */
  hobby: (id) => (
    <>
      <Sky id={id} top="#3D5BF0" bottom="#8C9CFF" />
      <g transform="rotate(-24 160 170)">
        <rect x="150" y="40" width="20" height="110" rx="6" fill="#1F36B8" />
        <rect x="144" y="30" width="32" height="24" rx="6" fill="#1F36B8" />
        <circle cx="160" cy="200" r="58" fill={`url(#${id}-gold)`} />
        <circle cx="160" cy="150" r="44" fill={`url(#${id}-gold)`} />
        <circle cx="160" cy="180" r="16" fill="#1F36B8" />
        <rect x="140" y="226" width="40" height="10" rx="4" fill="#C1121F" />
        <path d="M156 40 V226 M164 40 V226" stroke="#fff" stroke-width="2" />
      </g>
      <circle cx="300" cy="220" r="46" fill="#E9EDFF" />
      <path
        d="M300 174 l18 26 l-18 22 l-18 -22z M262 206 l20 -6 l18 22 l-6 28 M338 206 l-20 -6 l-18 22 l6 28"
        fill={`url(#${id}-red)`}
      />
      <path d="M0 266 H400 V320 H0z" fill="#1F36B8" />
    </>
  ),
  /** Sức khoẻ: tấm bảng có nhịp tim, nhiệt kế, viên thuốc (không dùng chữ thập đỏ). */
  clinic: (id) => (
    <>
      <Sky id={id} top="#4D66F2" bottom="#A3B0FF" />
      <rect x="60" y="60" width="160" height="210" rx="16" fill="#E9EDFF" />
      <rect x="110" y="48" width="60" height="26" rx="8" fill="#1F36B8" />
      <path
        d="M80 160 h30 l14 -36 l20 70 l16 -48 l12 14 h38"
        stroke={`url(#${id}-red)`}
        stroke-width="8"
        fill="none"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <g fill="#2D4BE0" opacity=".45">
        <rect x="84" y="210" width="110" height="10" rx="5" />
        <rect x="84" y="232" width="80" height="10" rx="5" />
      </g>
      <rect x="262" y="70" width="26" height="160" rx="13" fill="#fff" />
      <rect x="268" y="130" width="14" height="94" rx="7" fill="#E63946" />
      <circle cx="275" cy="236" r="22" fill="#E63946" />
      <g transform="rotate(30 330 210)">
        <rect x="300" y="194" width="64" height="30" rx="15" fill="#fff" />
        <path d="M332 194 h17 a15 15 0 0 1 0 30 h-17z" fill={`url(#${id}-gold)`} />
      </g>
      <path d="M0 280 H400 V320 H0z" fill="#1F36B8" />
    </>
  ),
  /** Thời tiết: mặt trời sau mây, mưa và tuyết. */
  weather: (id) => (
    <>
      <Sky id={id} top="#2D4BE0" bottom="#8C9CFF" />
      <circle cx="150" cy="110" r="56" fill={`url(#${id}-gold)`} />
      <g stroke="#FFD873" stroke-width="8" stroke-linecap="round">
        <path d="M150 22 v20 M78 50 l14 14 M62 110 h20 M222 50 l-14 14" />
      </g>
      <g fill="#E9EDFF">
        <circle cx="190" cy="160" r="44" />
        <circle cx="250" cy="146" r="54" />
        <circle cx="306" cy="170" r="38" />
        <rect x="150" y="160" width="190" height="50" rx="25" />
      </g>
      <g stroke="#C9D1FF" stroke-width="7" stroke-linecap="round">
        <path d="M190 232 l-8 20 M236 232 l-8 20 M282 232 l-8 20" />
      </g>
      <g fill="#fff">
        <circle cx="214" cy="270" r="6" />
        <circle cx="262" cy="276" r="6" />
        <circle cx="310" cy="262" r="6" />
      </g>
      <path d="M0 292 H400 V320 H0z" fill="#1F36B8" />
    </>
  ),
  /** Sinh nhật: bánh có nến, hộp quà, bóng bay. */
  birthday: (id) => (
    <>
      <Sky id={id} top="#3D5BF0" bottom="#A3B0FF" />
      <ellipse cx="72" cy="86" rx="28" ry="34" fill={`url(#${id}-red)`} />
      <ellipse cx="116" cy="70" rx="24" ry="30" fill={`url(#${id}-gold)`} />
      <path
        d="M72 120 q8 40 -4 80 M116 100 q-6 40 6 100"
        stroke="#E9EDFF"
        stroke-width="2"
        fill="none"
      />
      <rect x="140" y="170" width="140" height="90" rx="12" fill="#E9EDFF" />
      <rect x="150" y="130" width="120" height="44" rx="10" fill={`url(#${id}-red)`} />
      <path
        d="M150 156 q15 14 30 0 q15 14 30 0 q15 14 30 0 q15 14 30 0"
        stroke="#fff"
        stroke-width="6"
        fill="none"
      />
      <g fill="#FFD873">
        <rect x="174" y="100" width="8" height="30" rx="3" />
        <rect x="206" y="100" width="8" height="30" rx="3" />
        <rect x="238" y="100" width="8" height="30" rx="3" />
      </g>
      <g fill="#FFE59A">
        <ellipse cx="178" cy="92" rx="5" ry="8" />
        <ellipse cx="210" cy="92" rx="5" ry="8" />
        <ellipse cx="242" cy="92" rx="5" ry="8" />
      </g>
      <rect x="300" y="196" width="70" height="64" rx="8" fill={`url(#${id}-gold)`} />
      <rect x="330" y="196" width="10" height="64" fill="#C1121F" />
      <rect x="296" y="186" width="78" height="16" rx="6" fill="#F2A900" />
      <path d="M0 260 H400 V320 H0z" fill="#1F36B8" />
    </>
  ),
  /** Quần áo: móc treo áo len, khăn, mũ. */
  clothes: (id) => (
    <>
      <Sky id={id} top="#4D66F2" bottom="#93A2FF" />
      <path d="M20 70 H380" stroke="#E9EDFF" stroke-width="6" stroke-linecap="round" />
      <path
        d="M140 70 v14 l-60 30 h120z"
        stroke="#1F36B8"
        stroke-width="5"
        fill="none"
        stroke-linejoin="round"
      />
      <path
        d="M80 114 l-30 40 l26 18 l14 -16 v114 h100 v-114 l14 16 l26 -18 l-30 -40z"
        fill={`url(#${id}-red)`}
      />
      <path d="M110 114 q30 26 60 0" stroke="#fff" stroke-width="5" fill="none" />
      <g stroke="#fff" stroke-width="5" opacity=".55">
        <path d="M100 200 h80 M100 222 h80" />
      </g>
      <path d="M260 70 v20" stroke="#1F36B8" stroke-width="5" />
      <path d="M250 90 h20 v170 h-20z" fill={`url(#${id}-gold)`} />
      <g fill="#C1121F">
        <rect x="250" y="236" width="20" height="8" />
        <rect x="250" y="250" width="20" height="8" />
      </g>
      <path d="M300 180 a40 34 0 0 1 80 0z" fill="#E9EDFF" />
      <rect x="296" y="176" width="88" height="14" rx="6" fill="#C9D1FF" />
      <circle cx="340" cy="142" r="10" fill={`url(#${id}-gold)`} />
      <path d="M0 280 H400 V320 H0z" fill="#1F36B8" />
    </>
  ),
  /** Nhà ở và đồ đạc: ghế sofa, đèn cây, tranh treo tường, thảm. */
  room: (id) => (
    <>
      <Sky id={id} top="#C9D1FF" bottom="#E9EDFF" />
      <rect x="140" y="40" width="110" height="78" rx="6" fill="#fff" />
      <rect x="148" y="48" width="94" height="62" rx="4" fill="#3D5BF0" />
      <circle cx="222" cy="66" r="8" fill="#FFE59A" />
      <path d="M148 110 l32 -30 l22 18 l14 -10 l26 22z" fill="#1F36B8" />
      <path d="M0 236 H400 V320 H0z" fill="#5670F5" />
      <ellipse cx="190" cy="282" rx="150" ry="22" fill={`url(#${id}-gold)`} />
      <rect x="80" y="150" width="200" height="66" rx="20" fill={`url(#${id}-red)`} />
      <rect x="64" y="176" width="40" height="74" rx="16" fill="#C1121F" />
      <rect x="256" y="176" width="40" height="74" rx="16" fill="#C1121F" />
      <rect x="98" y="200" width="164" height="44" rx="12" fill="#E63946" />
      <rect x="92" y="248" width="10" height="16" rx="3" fill="#1F36B8" />
      <rect x="258" y="248" width="10" height="16" rx="3" fill="#1F36B8" />
      <path d="M340 262 V112" stroke="#1F36B8" stroke-width="6" />
      <path d="M316 112 h48 l-12 -44 h-24z" fill={`url(#${id}-gold)`} />
      <ellipse cx="340" cy="264" rx="22" ry="6" fill="#1F36B8" />
    </>
  ),
  /** Trường đại học: toà nhà có hàng cột, mũ tốt nghiệp. */
  university: (id) => (
    <>
      <Sky id={id} />
      <path d="M50 120 L200 60 L350 120z" fill="#E9EDFF" />
      <rect x="60" y="120" width="280" height="20" fill="#C9D1FF" />
      <g fill="#E9EDFF">
        <rect x="80" y="140" width="22" height="110" />
        <rect x="130" y="140" width="22" height="110" />
        <rect x="180" y="140" width="22" height="110" />
        <rect x="230" y="140" width="22" height="110" />
        <rect x="280" y="140" width="22" height="110" />
      </g>
      <rect x="50" y="250" width="300" height="20" fill="#C9D1FF" />
      <circle cx="200" cy="100" r="12" fill="#FFD873" />
      <path d="M290 40 l50 18 l-50 18 l-50 -18z" fill="#1F36B8" />
      <path d="M262 64 v20 q28 14 56 0 v-20" fill="#1F36B8" />
      <path d="M340 58 v26" stroke={`url(#${id}-gold)`} stroke-width="4" />
      <circle cx="340" cy="88" r="6" fill="#F2A900" />
      <path d="M0 270 H400 V320 H0z" fill="#1F36B8" />
    </>
  ),
  /** Nghề nghiệp: cặp tài liệu và máy tính xách tay. */
  work: (id) => (
    <>
      <Sky id={id} top="#3D5BF0" bottom="#93A2FF" />
      <rect x="40" y="226" width="320" height="14" rx="6" fill="#E9EDFF" />
      <rect x="70" y="110" width="170" height="110" rx="10" fill="#1F36B8" />
      <rect x="82" y="122" width="146" height="86" rx="4" fill="#E9EDFF" />
      <g fill="#2D4BE0" opacity=".5">
        <rect x="96" y="138" width="70" height="8" rx="4" />
        <rect x="96" y="156" width="110" height="8" rx="4" />
        <rect x="96" y="174" width="90" height="8" rx="4" />
      </g>
      <path d="M50 220 h210 l-14 8 h-182z" fill="#C9D1FF" />
      <rect x="270" y="150" width="100" height="76" rx="12" fill={`url(#${id}-red)`} />
      <path
        d="M300 150 v-14 a8 8 0 0 1 8 -8 h24 a8 8 0 0 1 8 8 v14"
        stroke="#C1121F"
        stroke-width="8"
        fill="none"
      />
      <rect x="270" y="178" width="100" height="10" fill="#C1121F" />
      <rect x="312" y="174" width="16" height="18" rx="3" fill={`url(#${id}-gold)`} />
      <circle cx="330" cy="70" r="22" fill="#FFE59A" opacity=".9" />
      <path d="M0 240 H400 V320 H0z" fill="#1F36B8" />
    </>
  ),
  /** Ngoại hình: khung chân dung và gương soi. */
  portrait: (id) => (
    <>
      <Sky id={id} top="#4D66F2" bottom="#A3B0FF" />
      <rect x="60" y="60" width="160" height="190" rx="10" fill={`url(#${id}-gold)`} />
      <rect x="76" y="76" width="128" height="158" rx="6" fill="#E9EDFF" />
      <path d="M100 234 q40 -70 80 0z" fill={`url(#${id}-red)`} />
      <circle cx="140" cy="140" r="30" fill="#FFD873" />
      <path d="M110 136 q4 -40 30 -40 q26 0 30 40 q-8 -22 -30 -24 q-22 2 -30 24z" fill="#1F36B8" />
      <g fill="#1F36B8">
        <circle cx="130" cy="142" r="3.5" />
        <circle cx="150" cy="142" r="3.5" />
      </g>
      <path
        d="M132 156 q8 6 16 0"
        stroke="#C1121F"
        stroke-width="3"
        fill="none"
        stroke-linecap="round"
      />
      <ellipse cx="300" cy="150" rx="56" ry="80" fill="#E9EDFF" />
      <ellipse cx="300" cy="150" rx="44" ry="68" fill="#C9D1FF" />
      <path
        d="M276 110 l20 -20 M270 140 l40 -40"
        stroke="#fff"
        stroke-width="6"
        stroke-linecap="round"
        opacity=".8"
      />
      <rect x="292" y="228" width="16" height="36" fill="#E9EDFF" />
      <path d="M0 264 H400 V320 H0z" fill="#1F36B8" />
    </>
  ),
  /** A2-01, gặp lại sau kỳ nghỉ: va li dán nhãn, mặt trời, hai cốc trà. */
  suitcase: (id) => (
    <>
      <Sky id={id} top="#4D66F2" bottom="#A3B0FF" />
      <circle cx="330" cy="68" r="30" fill="#FFE59A" />
      <path d="M0 262 H400 V320 H0z" fill="#1F36B8" />
      <path
        d="M126 118 v-28 q0 -12 12 -12 h44 q12 0 12 12 v28"
        stroke="#1F36B8"
        stroke-width="10"
        fill="none"
      />
      <rect x="86" y="116" width="148" height="138" rx="18" fill={`url(#${id}-red)`} />
      <g stroke="#C1121F" stroke-width="8">
        <path d="M124 122 V248 M196 122 V248" />
      </g>
      <circle cx="160" cy="160" r="20" fill={`url(#${id}-gold)`} />
      <rect
        x="140"
        y="200"
        width="44"
        height="28"
        rx="6"
        fill="#E9EDFF"
        transform="rotate(-8 162 214)"
      />
      <g fill="#1F36B8">
        <circle cx="106" cy="258" r="8" />
        <circle cx="214" cy="258" r="8" />
      </g>
      <g fill="#E9EDFF">
        <path d="M262 206 h44 v36 q0 14 -14 14 h-16 q-14 0 -14 -14z" />
        <path d="M318 206 h44 v36 q0 14 -14 14 h-16 q-14 0 -14 -14z" />
      </g>
      <g fill={`url(#${id}-gold)`}>
        <rect x="266" y="212" width="36" height="10" rx="3" />
        <rect x="322" y="212" width="36" height="10" rx="3" />
      </g>
      <path
        d="M276 196 q-8 -12 0 -24 M292 196 q-8 -12 0 -24 M332 196 q-8 -12 0 -24 M348 196 q-8 -12 0 -24"
        stroke="#fff"
        stroke-width="3"
        fill="none"
        opacity=".7"
      />
    </>
  ),
  /** A2-02, quà tặng: ba hộp quà buộc nơ, bó hoa. */
  gifts: (id) => (
    <>
      <Sky id={id} top="#3D5BF0" bottom="#93A2FF" />
      <path d="M0 258 H400 V320 H0z" fill="#1F36B8" />
      <rect x="60" y="150" width="120" height="108" rx="10" fill={`url(#${id}-red)`} />
      <rect x="52" y="134" width="136" height="26" rx="8" fill="#C1121F" />
      <rect x="112" y="134" width="16" height="124" fill={`url(#${id}-gold)`} />
      <path d="M120 134 q-34 -34 -40 -6 q4 14 40 6 q34 -34 40 -6 q-4 14 -40 6z" fill="#FFD873" />
      <rect x="196" y="186" width="96" height="72" rx="10" fill={`url(#${id}-gold)`} />
      <rect x="190" y="174" width="108" height="20" rx="6" fill="#F2A900" />
      <rect x="236" y="174" width="14" height="84" fill="#E9EDFF" />
      <path d="M243 174 q-24 -26 -30 -4 q4 10 30 4 q24 -26 30 -4 q-4 10 -30 4z" fill="#fff" />
      <rect x="306" y="214" width="64" height="44" rx="8" fill="#E9EDFF" />
      <rect x="332" y="214" width="12" height="44" fill="#E63946" />
      <g stroke="#0B7A4F" stroke-width="5" stroke-linecap="round">
        <path d="M330 206 l8 -66 M338 206 l18 -58 M346 206 l-2 -70" />
      </g>
      <g fill={`url(#${id}-red)`}>
        <circle cx="334" cy="138" r="14" />
        <circle cx="358" cy="146" r="12" />
      </g>
      <circle cx="342" cy="130" r="13" fill="#FFD873" />
    </>
  ),
  /** A2-03, bạn bè: hai cốc chạm nhau, trái tim, nốt nhạc. */
  friends: (id) => (
    <>
      <Sky id={id} top="#4D66F2" bottom="#B5C0FF" />
      <path d="M0 256 H400 V320 H0z" fill="#1F36B8" />
      <g transform="rotate(-12 150 190)">
        <path d="M100 130 h96 v100 q0 26 -26 26 h-44 q-26 0 -26 -26z" fill={`url(#${id}-red)`} />
        <path
          d="M196 150 q34 0 34 30 q0 30 -34 30"
          stroke="#C1121F"
          stroke-width="12"
          fill="none"
        />
      </g>
      <g transform="rotate(12 250 190)">
        <path d="M204 130 h96 v100 q0 26 -26 26 h-44 q-26 0 -26 -26z" fill={`url(#${id}-gold)`} />
        <path
          d="M204 150 q-34 0 -34 30 q0 30 34 30"
          stroke="#F2A900"
          stroke-width="12"
          fill="none"
        />
      </g>
      <path
        d="M200 92 c-10 -22 -40 -14 -32 8 c6 14 32 30 32 30 c0 0 26 -16 32 -30 c8 -22 -22 -30 -32 -8z"
        fill="#fff"
      />
      <g fill="#E9EDFF">
        <circle cx="74" cy="92" r="10" />
        <rect x="80" y="44" width="6" height="48" />
        <path d="M86 44 q20 6 20 24 q-8 -10 -20 -10z" />
        <circle cx="334" cy="80" r="10" />
        <rect x="340" y="32" width="6" height="48" />
        <path d="M346 32 q20 6 20 24 q-8 -10 -20 -10z" />
      </g>
    </>
  ),
  /** A2-04, vị trí: bản đồ gấp ba, đường đi nét đứt, ghim đánh dấu. */
  map: (id) => (
    <>
      <Sky id={id} top="#C9D1FF" bottom="#E9EDFF" />
      <path d="M50 90 l100 -24 l100 24 l100 -24 v190 l-100 24 l-100 -24 l-100 24z" fill="#fff" />
      <path d="M150 66 v190 l100 24 v-190z" fill="#E9EDFF" />
      <path
        d="M70 130 q60 -30 110 20 q50 50 110 0 q30 -26 50 -10"
        stroke="#2D4BE0"
        stroke-width="6"
        fill="none"
        stroke-dasharray="12 10"
        stroke-linecap="round"
      />
      <path d="M60 220 q40 -10 80 6 q40 16 90 -10" stroke="#93A2FF" stroke-width="16" fill="none" />
      <g fill="#0B7A4F" opacity=".75">
        <circle cx="92" cy="186" r="12" />
        <circle cx="112" cy="176" r="9" />
        <circle cx="290" cy="216" r="12" />
      </g>
      <rect x="184" y="196" width="40" height="30" rx="4" fill={`url(#${id}-gold)`} />
      {/* Ghim bản đồ: đầu tròn, mũi nhọn chạm cuối đường đi. */}
      <path
        d="M336 168 C322 150 310 138 310 122 a26 26 0 0 1 52 0 c0 16 -12 28 -26 46z"
        fill={`url(#${id}-red)`}
      />
      <circle cx="336" cy="122" r="10" fill="#fff" />
    </>
  ),
  /** A2-05: điện thoại và tin nhắn. */
  phone: (id) => (
    <>
      <Sky id={id} top="#4D66F2" bottom="#A3B0FF" />
      <path d="M0 262 H400 V320 H0z" fill="#1F36B8" />
      <rect x="150" y="72" width="112" height="196" rx="20" fill="#1F36B8" />
      <rect x="160" y="90" width="92" height="158" rx="10" fill="#E9EDFF" />
      <rect x="170" y="104" width="54" height="20" rx="10" fill="#fff" />
      <rect x="188" y="134" width="54" height="20" rx="10" fill={`url(#${id}-gold)`} />
      <rect x="170" y="164" width="44" height="20" rx="10" fill="#fff" />
      <rect x="196" y="194" width="46" height="20" rx="10" fill={`url(#${id}-red)`} />
      <path
        d="M56 112 h64 q10 0 10 10 v30 q0 10 -10 10 h-40 l-16 14 v-14 h-8 q-10 0 -10 -10 v-30 q0 -10 10 -10z"
        fill="#fff"
      />
      <g fill="#2D4BE0">
        <circle cx="72" cy="137" r="6" />
        <circle cx="92" cy="137" r="6" />
        <circle cx="112" cy="137" r="6" />
      </g>
      <path
        d="M318 120 c-10 -16 -34 -8 -30 10 c3 14 30 30 30 30 c0 0 27 -16 30 -30 c4 -18 -20 -26 -30 -10z"
        fill={`url(#${id}-red)`}
      />
    </>
  ),
  /** A2-06: sạp chợ với mái che kẻ sọc và quả. */
  stall: (id) => (
    <>
      <Sky id={id} top="#3D5BF0" bottom="#A3B0FF" />
      <path d="M0 262 H400 V320 H0z" fill="#1F36B8" />
      <path d="M70 96 H330 L344 136 H56z" fill="#fff" />
      <g fill={`url(#${id}-red)`}>
        <path d="M70 96 h37 l-6 40 h-45z" />
        <path d="M144 96 h37 l2 40 h-45z" />
        <path d="M218 96 h37 l10 40 h-45z" />
        <path d="M292 96 h38 l14 40 h-45z" />
      </g>
      <g fill="#E9EDFF">
        <rect x="80" y="136" width="10" height="126" />
        <rect x="310" y="136" width="10" height="126" />
      </g>
      <rect x="70" y="200" width="260" height="58" rx="8" fill="#8A5A2B" />
      <g fill={`url(#${id}-red)`}>
        <circle cx="112" cy="194" r="16" />
        <circle cx="140" cy="190" r="16" />
        <circle cx="126" cy="172" r="15" />
      </g>
      <g fill={`url(#${id}-gold)`}>
        <circle cx="200" cy="192" r="17" />
        <circle cx="230" cy="190" r="17" />
        <circle cx="215" cy="168" r="16" />
      </g>
      <g fill="#2FA36B">
        <ellipse cx="280" cy="188" rx="22" ry="16" />
        <path d="M280 172 l-6 -16 l12 4z" />
      </g>
    </>
  ),
  /** A2-07: toà ký túc xá có cửa sổ sáng đèn. */
  neighbors: (id) => (
    <>
      <Sky id={id} top="#22308F" bottom="#5670F5" />
      <circle cx="334" cy="70" r="24" fill="#FFE59A" />
      <path d="M0 262 H400 V320 H0z" fill="#1F36B8" />
      <rect x="104" y="80" width="192" height="182" rx="8" fill="#E9EDFF" />
      <g fill="#93A2FF">
        <rect x="124" y="100" width="36" height="30" rx="4" />
        <rect x="182" y="100" width="36" height="30" rx="4" />
        <rect x="124" y="146" width="36" height="30" rx="4" />
        <rect x="240" y="146" width="36" height="30" rx="4" />
        <rect x="182" y="192" width="36" height="30" rx="4" />
      </g>
      <g fill={`url(#${id}-gold)`}>
        <rect x="240" y="100" width="36" height="30" rx="4" />
        <rect x="182" y="146" width="36" height="30" rx="4" />
        <rect x="124" y="192" width="36" height="30" rx="4" />
        <rect x="240" y="192" width="36" height="30" rx="4" />
      </g>
      <rect x="186" y="232" width="28" height="30" rx="4" fill={`url(#${id}-red)`} />
      <rect x="40" y="236" width="44" height="8" rx="4" fill="#8A5A2B" />
      <rect x="316" y="236" width="44" height="8" rx="4" fill="#8A5A2B" />
    </>
  ),
  /** A2-08: cây thông Năm mới và cành mai ngày Tết. */
  newyear: (id) => (
    <>
      <Sky id={id} top="#22308F" bottom="#5670F5" />
      <path d="M0 262 H400 V320 H0z" fill="#E9EDFF" />
      <g fill="#0B7A4F">
        <path d="M130 84 L184 160 H76z" />
        <path d="M130 124 L196 214 H64z" />
        <path d="M130 170 L208 262 H52z" />
      </g>
      <path
        d="M130 70 l7 14 h15 l-12 9 l5 15 l-15 -9 l-15 9 l5 -15 l-12 -9 h15z"
        fill={`url(#${id}-gold)`}
      />
      <g fill={`url(#${id}-red)`}>
        <circle cx="110" cy="182" r="8" />
        <circle cx="154" cy="214" r="8" />
        <circle cx="100" cy="240" r="8" />
      </g>
      <g fill={`url(#${id}-gold)`}>
        <circle cx="146" cy="150" r="7" />
        <circle cx="124" cy="226" r="7" />
        <circle cx="172" cy="244" r="7" />
      </g>
      <path
        d="M380 96 q-60 20 -96 74 M330 120 q-6 28 -30 50 M310 150 q20 10 30 36"
        stroke="#6B4423"
        stroke-width="6"
        fill="none"
        stroke-linecap="round"
      />
      <g fill={`url(#${id}-gold)`}>
        <circle cx="352" cy="104" r="9" />
        <circle cx="326" cy="128" r="9" />
        <circle cx="298" cy="160" r="9" />
        <circle cx="306" cy="128" r="8" />
        <circle cx="338" cy="182" r="9" />
        <circle cx="286" cy="176" r="8" />
      </g>
      <rect x="250" y="224" width="44" height="38" rx="4" fill={`url(#${id}-red)`} />
      <rect x="268" y="224" width="8" height="38" fill={`url(#${id}-gold)`} />
    </>
  ),
  /** A2-09: việc nhà — chậu giặt, bàn là, bình tưới. */
  chores: (id) => (
    <>
      <Sky id={id} />
      <g transform="translate(0 -24)">
        <path d="M0 262 H400 V370 H0z" fill="#E9EDFF" />
        <rect x="40" y="170" width="120" height="92" rx="14" fill="#93A2FF" />
        <circle cx="100" cy="224" r="27" fill="#E9EDFF" />
        <circle cx="100" cy="224" r="17" fill="#5670F5" />
        <path
          d="M88 228 q12 8 24 0"
          stroke="#E9EDFF"
          stroke-width="4"
          fill="none"
          stroke-linecap="round"
        />
        <rect x="40" y="170" width="120" height="22" rx="10" fill="#5670F5" />
        <rect x="54" y="177" width="30" height="8" rx="4" fill={`url(#${id}-gold)`} />
        <circle cx="136" cy="181" r="5" fill="#E9EDFF" />
        <rect x="48" y="254" width="12" height="8" fill="#22308F" />
        <rect x="140" y="254" width="12" height="8" fill="#22308F" />
        <path d="M190 246 q10 -46 70 -46 h40 q16 0 16 16 v30z" fill={`url(#${id}-red)`} />
        <path
          d="M222 200 q0 -22 30 -22 h34"
          stroke="#22308F"
          stroke-width="8"
          fill="none"
          stroke-linecap="round"
        />
        <rect x="186" y="246" width="134" height="10" rx="5" fill="#22308F" />
        <path
          d="M332 176 h34 v52 a8 8 0 0 1 -8 8 h-18 a8 8 0 0 1 -8 -8z"
          fill={`url(#${id}-gold)`}
        />
        <path
          d="M332 190 l-30 -22"
          stroke={`url(#${id}-gold)`}
          stroke-width="8"
          stroke-linecap="round"
        />
        <path
          d="M366 188 q22 0 22 -22"
          stroke="#22308F"
          stroke-width="6"
          fill="none"
          stroke-linecap="round"
        />
      </g>
    </>
  ),
  /** A2-10: kế hoạch mùa hè — mặt trời, biển, vali. */
  summer: (id) => (
    <>
      <Sky id={id} />
      <g transform="translate(0 -24)">
        <circle cx="320" cy="76" r="34" fill={`url(#${id}-gold)`} />
        <path d="M0 210 q50 -18 100 0 t100 0 t100 0 t100 0 V370 H0z" fill="#22308F" />
        <path d="M0 262 H400 V370 H0z" fill="#FFE59A" />
        <rect x="70" y="188" width="92" height="74" rx="12" fill={`url(#${id}-red)`} />
        <path
          d="M98 188 v-16 h36 v16"
          stroke="#22308F"
          stroke-width="8"
          fill="none"
          stroke-linejoin="round"
        />
        <rect x="70" y="214" width="92" height="8" fill="#22308F" />
        <path d="M270 262 V150" stroke="#8A5A2B" stroke-width="8" stroke-linecap="round" />
        <path d="M210 160 q60 -60 120 0z" fill={`url(#${id}-gold)`} />
      </g>
    </>
  ),
  /** A2-11: nồi borscht và củ dền. */
  recipe: (id) => (
    <>
      <Sky id={id} />
      <g transform="translate(0 -24)">
        <path d="M0 262 H400 V370 H0z" fill="#E9EDFF" />
        <path d="M96 170 h168 v62 a30 30 0 0 1 -30 30 h-108 a30 30 0 0 1 -30 -30z" fill="#22308F" />
        <rect x="80" y="160" width="200" height="16" rx="8" fill="#E9EDFF" />
        <rect x="64" y="186" width="34" height="12" rx="6" fill="#22308F" />
        <rect x="262" y="186" width="34" height="12" rx="6" fill="#22308F" />
        <ellipse cx="180" cy="168" rx="84" ry="10" fill={`url(#${id}-red)`} />
        <path
          d="M150 140 q-10 -20 0 -40 M180 140 q-10 -20 0 -40 M210 140 q-10 -20 0 -40"
          stroke="#E9EDFF"
          stroke-width="6"
          fill="none"
          stroke-linecap="round"
        />
        <circle cx="326" cy="226" r="30" fill={`url(#${id}-red)`} />
        <path
          d="M326 196 q-8 -30 -26 -40 M326 196 q8 -30 28 -36"
          stroke="#0B7A4F"
          stroke-width="8"
          fill="none"
          stroke-linecap="round"
        />
      </g>
    </>
  ),
  /** A2-12: học kỹ năng mới — cây đàn và cuốn sách mở. */
  commute: (id) => (
    <>
      <Sky id={id} />
      <g transform="translate(0 -24)">
        <path
          d="M0 150 h60 v-70 h50 v70 h30 v-100 h56 v100 h40 v-60 h48 v60 h116 v200 H0z"
          fill="#93A2FF"
        />
        <path d="M0 262 H400 V344 H0z" fill="#22308F" />
        <g stroke="#FFFFFF" stroke-width="6" stroke-dasharray="26 18">
          <path d="M0 304 H400" />
        </g>
        <path d="M0 252 H400 v10 H0z" fill="#E9EDFF" />
        <rect x="190" y="196" width="170" height="76" rx="16" fill={`url(#${id}-gold)`} />
        <rect x="204" y="208" width="34" height="26" rx="5" fill="#E9EDFF" />
        <rect x="246" y="208" width="34" height="26" rx="5" fill="#E9EDFF" />
        <rect x="288" y="208" width="34" height="26" rx="5" fill="#E9EDFF" />
        <rect x="330" y="208" width="22" height="40" rx="5" fill="#E9EDFF" />
        <circle cx="226" cy="274" r="14" fill="#1A1F4D" />
        <circle cx="322" cy="274" r="14" fill="#1A1F4D" />
        <circle cx="226" cy="274" r="5" fill="#E9EDFF" />
        <circle cx="322" cy="274" r="5" fill="#E9EDFF" />
        <circle cx="96" cy="176" r="14" fill="#FFD2B0" />
        <path d="M84 196 h24 l6 44 h-36z" fill={`url(#${id}-red)`} />
        <path
          d="M88 240 l-10 22 M104 240 l12 22"
          stroke="#1A1F4D"
          stroke-width="7"
          stroke-linecap="round"
        />
        <path
          d="M60 140 q36 -40 80 -20"
          stroke="#FFFFFF"
          stroke-width="5"
          fill="none"
          stroke-linecap="round"
          stroke-dasharray="10 9"
        />
        <path d="M134 112 l12 10 -15 6z" fill="#FFFFFF" />
      </g>
    </>
  ),
  voyage: (id) => (
    <>
      <Sky id={id} />
      <g transform="translate(0 -24)">
        <circle cx="340" cy="130" r="24" fill={`url(#${id}-gold)`} />
        <path d="M30 150 q20 -26 48 -10 q20 -22 44 0 q24 2 18 20 H40z" fill="#E9EDFF" />
        <path d="M250 176 q16 -20 38 -8 q16 -16 34 0 q18 2 14 16 H250z" fill="#E9EDFF" />
        <path
          transform="translate(30 76)"
          d="M120 70 l70 -12 26 -22 h10 l-12 28 40 -4 8 8 -40 12 10 6 -8 4 -18 -8 -50 10z"
          fill="#FFFFFF"
        />
        <path d="M0 236 H400 V344 H0z" fill="#22308F" />
        <path
          d="M0 236 q25 -10 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 v10 H0z"
          fill="#5670F5"
        />
        <path d="M100 236 h200 l-26 40 H126z" fill={`url(#${id}-red)`} />
        <rect x="140" y="204" width="110" height="32" rx="6" fill="#FFFFFF" />
        <circle cx="162" cy="220" r="6" fill="#5670F5" />
        <circle cx="186" cy="220" r="6" fill="#5670F5" />
        <circle cx="210" cy="220" r="6" fill="#5670F5" />
        <rect x="226" y="178" width="16" height="28" rx="3" fill={`url(#${id}-gold)`} />
        <path
          d="M20 300 q20 -8 40 0 M300 310 q20 -8 40 0"
          stroke="#93A2FF"
          stroke-width="5"
          fill="none"
          stroke-linecap="round"
        />
      </g>
    </>
  ),
  moving: (id) => (
    <>
      <Sky id={id} />
      <g transform="translate(0 -24)">
        <rect x="40" y="100" width="130" height="146" rx="6" fill="#E9EDFF" />
        <g fill="#93A2FF">
          <rect x="58" y="126" width="36" height="30" rx="4" />
          <rect x="116" y="126" width="36" height="30" rx="4" />
          <rect x="58" y="176" width="36" height="30" rx="4" />
          <rect x="116" y="176" width="36" height="30" rx="4" />
        </g>
        <rect x="88" y="204" width="34" height="42" rx="4" fill="#5670F5" />
        <path d="M0 246 H400 V344 H0z" fill="#22308F" />
        <g transform="translate(0 -24)">
          <rect x="200" y="176" width="120" height="86" rx="8" fill={`url(#${id}-red)`} />
          <path d="M320 200 h40 l26 30 v32 h-66z" fill={`url(#${id}-red)`} />
          <path d="M330 208 h26 l18 22 h-44z" fill="#E9EDFF" />
          <circle cx="236" cy="266" r="15" fill="#1A1F4D" />
          <circle cx="350" cy="266" r="15" fill="#1A1F4D" />
          <circle cx="236" cy="266" r="5" fill="#E9EDFF" />
          <circle cx="350" cy="266" r="5" fill="#E9EDFF" />
          <rect x="222" y="140" width="40" height="36" rx="3" fill={`url(#${id}-gold)`} />
          <rect x="266" y="150" width="34" height="26" rx="3" fill={`url(#${id}-gold)`} />
          <path d="M222 156 h40 M283 150 v26" stroke="#B57A00" stroke-width="3" />
        </g>
      </g>
    </>
  ),
  /** A2-16: khách đến, cửa mở, dép đi trong nhà ở phòng ngoài. */
  guests: (id) => (
    <>
      <Sky id={id} />
      <g transform="translate(0 -24)">
        <path d="M0 262 H400 V344 H0z" fill="#22308F" />
        <rect x="36" y="70" width="220" height="192" rx="6" fill="#E9EDFF" />
        <rect x="90" y="118" width="96" height="144" rx="6" fill="#1A1F4D" />
        <path d="M100 262 V132 H176 V262z" fill="#FFD873" opacity="0.35" />
        <path d="M186 118 l40 16 v112 l-40 16z" fill="#5670F5" />
        <circle cx="218" cy="194" r="4" fill={`url(#${id}-gold)`} />
        <rect x="82" y="258" width="112" height="10" rx="4" fill="#93A2FF" />
        <g fill={`url(#${id}-gold)`}>
          <ellipse cx="122" cy="252" rx="14" ry="6" />
          <ellipse cx="154" cy="252" rx="14" ry="6" />
        </g>
        <circle cx="240" cy="146" r="7" fill={`url(#${id}-gold)`} />
        <g stroke="#FFD873" stroke-width="4" fill="none" stroke-linecap="round">
          <path d="M256 134 q8 12 0 24" />
          <path d="M266 126 q14 20 0 40" />
        </g>
        <circle cx="318" cy="134" r="18" fill="#FFD873" />
        <path d="M296 160 h44 l16 84 h-76z" fill={`url(#${id}-red)`} />
        <rect x="302" y="244" width="12" height="20" rx="4" fill="#1A1F4D" />
        <rect x="322" y="244" width="12" height="20" rx="4" fill="#1A1F4D" />
        <rect x="270" y="186" width="34" height="28" rx="3" fill={`url(#${id}-gold)`} />
        <path d="M287 186 v28 M270 200 h34" stroke="#C1121F" stroke-width="3" />
      </g>
    </>
  ),
  /** A2-23: buổi phỏng vấn, hai người hai bên bàn, tờ CV. */
  interview: (id) => (
    <>
      <Sky id={id} top="#5670F5" bottom="#A9B6FF" />
      <path d="M0 262 H400 V370 H0z" fill="#E9EDFF" />
      <g transform="translate(40 52) scale(0.8)">
        <rect x="40" y="190" width="320" height="18" rx="6" fill="#1B2154" />
        <rect x="60" y="208" width="12" height="60" fill="#1B2154" />
        <rect x="328" y="208" width="12" height="60" fill="#1B2154" />
        <circle cx="110" cy="96" r="30" fill={`url(#${id}-gold)`} />
        <path d="M60 190 Q60 136 110 136 Q160 136 160 190z" fill={`url(#${id}-red)`} />
        <circle cx="290" cy="96" r="30" fill="#F3C9A8" />
        <path
          d="M262 92 Q262 60 290 60 Q318 60 318 92 Q306 78 290 78 Q274 78 262 92z"
          fill="#1B2154"
        />
        <path d="M240 190 Q240 136 290 136 Q340 136 340 190z" fill="#3D5BF0" />
        <rect x="170" y="150" width="60" height="40" rx="4" fill="#FFFFFF" />
        <path
          d="M178 162 H222 M178 172 H214 M178 182 H218"
          stroke="#93A2FF"
          stroke-width="3"
          stroke-linecap="round"
        />
      </g>
    </>
  ),
  /** A2-24: hai đất nước — mái vòm củ hành và nón lá, nối bằng đường bay. Không vẽ cờ (DESIGN.md mục 1). */
  countries: (id) => (
    <>
      <Sky id={id} top="#5670F5" bottom="#A9B6FF" />
      <path d="M0 250 H400 V320 H0z" fill="#E9EDFF" />
      <path d="M0 250 Q60 238 120 250 T240 250 T400 248 V262 H0z" fill="#C9D1FF" />
      <rect x="58" y="160" width="74" height="92" fill="#FFFFFF" />
      <rect x="58" y="160" width="16" height="92" fill="#DCE2FF" />
      <rect x="86" y="196" width="18" height="30" rx="9" fill="#3D5BF0" opacity=".6" />
      <path
        d="M95 96 C122 124 128 146 118 160 H72 C62 146 68 124 95 96z"
        fill={`url(#${id}-gold)`}
      />
      <rect x="93" y="80" width="4" height="18" fill={`url(#${id}-gold)`} />
      <path d="M250 196 L304 150 L358 196z" fill={`url(#${id}-gold)`} />
      <path d="M262 196 Q304 210 346 196" stroke="#C78A00" stroke-width="4" fill="none" />
      <path
        d="M304 150 L292 196 M304 150 L316 196"
        stroke="#C78A00"
        stroke-width="2"
        opacity=".5"
      />
      <g fill={`url(#${id}-red)`}>
        <path d="M304 210 C292 226 292 240 304 250 C316 240 316 226 304 210z" />
        <path d="M282 222 C280 238 288 248 302 250 C296 238 292 228 282 222z" />
        <path d="M326 222 C328 238 320 248 306 250 C312 238 316 228 326 222z" />
      </g>
      <path
        d="M140 140 Q200 70 250 140"
        stroke="#FFFFFF"
        stroke-width="4"
        stroke-dasharray="10 8"
        fill="none"
        stroke-linecap="round"
      />
      <path d="M196 94 l18 6 l-18 6 l4 -6z" fill="#FFFFFF" />
    </>
  ),
  space: (id) => (
    <>
      <Sky id={id} top="#1B2154" bottom="#3D5BF0" />
      <g fill="#FFFFFF">
        <circle cx="60" cy="70" r="3" />
        <circle cx="120" cy="40" r="2" />
        <circle cx="330" cy="60" r="3" />
        <circle cx="360" cy="130" r="2" />
        <circle cx="40" cy="160" r="2" />
        <circle cx="250" cy="30" r="2" />
      </g>
      <circle cx="200" cy="330" r="140" fill="#3D5BF0" />
      <path
        d="M90 250 Q140 230 170 260 Q200 290 250 270 Q290 255 320 280"
        stroke="#2BB673"
        stroke-width="18"
        fill="none"
        stroke-linecap="round"
      />
      <ellipse
        cx="200"
        cy="200"
        rx="150"
        ry="40"
        fill="none"
        stroke="#DDE3FF"
        stroke-width="3"
        stroke-dasharray="8 10"
      />
      <g transform="translate(300 168) rotate(-20)">
        <circle cx="0" cy="0" r="22" fill="#DDE3FF" />
        <circle cx="0" cy="0" r="9" fill="#1B2154" />
        <rect x="-60" y="-6" width="34" height="12" rx="3" fill={`url(#${id}-gold)`} />
        <rect x="26" y="-6" width="34" height="12" rx="3" fill={`url(#${id}-gold)`} />
      </g>
      <g fill={`url(#${id}-red)`}>
        <path d="M70 120 l6 12 l13 2 l-10 9 l3 13 l-12 -7 l-12 7 l3 -13 l-10 -9 l13 -2z" />
      </g>
    </>
  ),
  appointment: (id) => (
    <>
      <Sky id={id} top="#5670F5" bottom="#A9B6FF" />
      <path d="M0 262 H400 V370 H0z" fill="#E9EDFF" />
      <g transform="translate(40 52) scale(0.8)">
        <rect x="70" y="70" width="150" height="150" rx="14" fill="#FFFFFF" />
        <rect x="70" y="70" width="150" height="38" rx="14" fill={`url(#${id}-red)`} />
        <rect x="70" y="94" width="150" height="14" fill={`url(#${id}-red)`} />
        <g fill="#1B2154">
          <rect x="100" y="58" width="10" height="26" rx="5" />
          <rect x="180" y="58" width="10" height="26" rx="5" />
        </g>
        <g fill="#DDE3FF">
          <rect x="88" y="124" width="26" height="22" rx="5" />
          <rect x="132" y="124" width="26" height="22" rx="5" />
          <rect x="176" y="124" width="26" height="22" rx="5" />
          <rect x="88" y="162" width="26" height="22" rx="5" />
          <rect x="176" y="162" width="26" height="22" rx="5" />
        </g>
        <rect x="132" y="162" width="26" height="22" rx="5" fill={`url(#${id}-gold)`} />
        <circle cx="280" cy="170" r="56" fill="#FFFFFF" stroke="#1B2154" stroke-width="8" />
        <path
          d="M280 170 V130 M280 170 L306 186"
          stroke="#1B2154"
          stroke-width="8"
          stroke-linecap="round"
        />
        <circle cx="280" cy="170" r="7" fill={`url(#${id}-red)`} />
        <path
          d="M310 116 L322 100 M250 116 L238 100"
          stroke="#1B2154"
          stroke-width="8"
          stroke-linecap="round"
        />
      </g>
    </>
  ),
  message: (id) => (
    <>
      <Sky id={id} top="#5670F5" bottom="#A9B6FF" />
      <path d="M0 262 H400 V370 H0z" fill="#E9EDFF" />
      <g transform="translate(40 52) scale(0.8)">
        <rect x="150" y="40" width="100" height="196" rx="18" fill="#1B2154" />
        <rect x="158" y="56" width="84" height="164" rx="8" fill="#FFFFFF" />
        <rect x="166" y="68" width="52" height="22" rx="11" fill="#DDE3FF" />
        <rect x="182" y="100" width="52" height="22" rx="11" fill={`url(#${id}-gold)`} />
        <rect x="166" y="132" width="60" height="22" rx="11" fill="#DDE3FF" />
        <g fill="#3D5BF0">
          <circle cx="180" cy="79" r="3" />
          <circle cx="192" cy="79" r="3" />
          <circle cx="204" cy="79" r="3" />
        </g>
        <path
          d="M84 96 Q84 72 108 72 H128 Q144 72 144 92 Q144 112 128 112 H104 L92 124 L96 110 Q84 106 84 96z"
          fill="#FFFFFF"
        />
        <path
          d="M100 92 H128 M100 100 H120"
          stroke="#93A2FF"
          stroke-width="4"
          stroke-linecap="round"
        />
        <path
          d="M316 140 Q316 116 292 116 H272 Q256 116 256 136 Q256 156 272 156 H296 L308 168 L304 154 Q316 150 316 140z"
          fill={`url(#${id}-red)`}
        />
        <path
          d="M272 136 H300 M272 144 H292"
          stroke="#FFFFFF"
          stroke-width="4"
          stroke-linecap="round"
        />
      </g>
    </>
  ),
  forecast: (id) => (
    <>
      <Sky id={id} top="#5670F5" bottom="#A9B6FF" />
      <path d="M0 262 H400 V370 H0z" fill="#E9EDFF" />
      <g transform="translate(40 52) scale(0.8)">
        <circle cx="150" cy="96" r="44" fill={`url(#${id}-gold)`} />
        <g stroke={`url(#${id}-gold)`} stroke-width="6" stroke-linecap="round">
          <path d="M92 96 H80 M109 55 L101 47" />
        </g>
        <path
          d="M118 168 Q112 126 156 124 Q170 92 210 100 Q246 84 262 120 Q300 120 298 152 Q298 174 272 174 H134 Q118 174 118 168z"
          fill="#FFFFFF"
        />
        <g stroke="#3D5BF0" stroke-width="6" stroke-linecap="round">
          <path d="M160 192 L152 210 M200 192 L192 210 M240 192 L232 210" />
        </g>
        <rect x="318" y="96" width="24" height="120" rx="12" fill="#FFFFFF" />
        <rect x="325" y="140" width="10" height="70" rx="5" fill={`url(#${id}-red)`} />
        <circle cx="330" cy="220" r="18" fill={`url(#${id}-red)`} />
        <g stroke="#93A2FF" stroke-width="3" stroke-linecap="round">
          <path d="M346 116 H354 M346 136 H354 M346 156 H354 M346 176 H354" />
        </g>
      </g>
    </>
  ),
  compare: (id) => (
    <>
      <Sky id={id} />
      <g transform="translate(0 16)">
        <path d="M0 246 H400 V370 H0z" fill="#E9EDFF" />
        <path d="M170 262 L200 120 L230 262z" fill="#1A1F4D" />
        <rect x="150" y="252" width="100" height="14" rx="7" fill="#1A1F4D" />
        <path
          d="M80 136 L320 104"
          stroke={`url(#${id}-gold)`}
          stroke-width="10"
          stroke-linecap="round"
        />
        <circle cx="200" cy="120" r="12" fill={`url(#${id}-gold)`} />
        <g stroke="#1A1F4D" stroke-width="3" fill="none">
          <path d="M80 136 L52 196 M80 136 L108 196" />
          <path d="M320 104 L292 164 M320 104 L348 164" />
        </g>
        <path d="M40 196 H120 Q80 222 40 196z" fill={`url(#${id}-gold)`} />
        <path d="M280 164 H360 Q320 190 280 164z" fill={`url(#${id}-gold)`} />
        <rect x="54" y="160" width="52" height="34" rx="4" fill="#FFFFFF" />
        <rect x="60" y="165" width="40" height="24" rx="2" fill="#5670F5" />
        <rect x="46" y="192" width="68" height="6" rx="3" fill="#E9EDFF" />
        <rect x="300" y="134" width="40" height="28" rx="4" fill="#FFFFFF" />
        <rect x="305" y="138" width="30" height="20" rx="2" fill={`url(#${id}-red)`} />
        <rect x="294" y="160" width="52" height="5" rx="2.5" fill="#E9EDFF" />
      </g>
    </>
  ),
  /** A2-17: sân ga tàu điện ngầm, đoàn tàu trong đường hầm, biển chỉ lối. */
  metro: (id) => (
    <>
      <Sky id={id} top="#22308F" bottom="#3D5BF0" />
      <g transform="translate(0 -24)">
        <path d="M24 262 V150 Q200 40 376 150 V262z" fill="#E9EDFF" />
        <path d="M64 262 V166 Q200 88 336 166 V262z" fill="#1A1F4D" />
        <rect x="84" y="168" width="232" height="76" rx="20" fill={`url(#${id}-red)`} />
        <g fill="#E9EDFF">
          <rect x="102" y="184" width="34" height="26" rx="5" />
          <rect x="182" y="184" width="36" height="26" rx="5" />
          <rect x="264" y="184" width="34" height="26" rx="5" />
        </g>
        <g fill="#7A0C14">
          <rect x="146" y="182" width="26" height="58" rx="4" />
          <rect x="228" y="182" width="26" height="58" rx="4" />
        </g>
        <path d="M0 262 H400 V344 H0z" fill="#5670F5" />
        <rect x="0" y="262" width="400" height="8" fill={`url(#${id}-gold)`} />
        <rect x="150" y="96" width="100" height="34" rx="8" fill={`url(#${id}-gold)`} />
        <path
          d="M168 113 H226 M214 103 L228 113 L214 123"
          stroke="#1A1F4D"
          stroke-width="5"
          fill="none"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
    </>
  ),
  skills: (id) => (
    <>
      <Sky id={id} />
      <g transform="translate(0 -24)">
        <path d="M0 262 H400 V370 H0z" fill="#E9EDFF" />
        <path d="M60 252 q60 -24 120 0 v-90 q-60 -24 -120 0z" fill="#FFFFFF" />
        <path d="M180 252 q60 -24 120 0 v-90 q-60 -24 -120 0z" fill="#E9EDFF" />
        <path d="M180 162 v90" stroke="#5670F5" stroke-width="4" />
        <g stroke="#93A2FF" stroke-width="6" stroke-linecap="round" fill="none">
          <path d="M80 180 q40 -14 80 0" />
          <path d="M80 204 q40 -14 80 0" />
          <path d="M200 180 q40 -14 80 0" />
          <path d="M200 204 q40 -14 80 0" />
        </g>
        <ellipse cx="342" cy="210" rx="32" ry="40" fill={`url(#${id}-gold)`} />
        <circle cx="342" cy="214" r="10" fill="#22308F" />
        <rect x="336" y="70" width="12" height="130" rx="6" fill="#8A5A2B" />
        <rect x="330" y="62" width="24" height="20" rx="6" fill={`url(#${id}-red)`} />
      </g>
    </>
  ),
  /** Trò chơi «Ghép cặp»: hai thẻ nối với nhau. */
  'game-match': (id) => (
    <>
      <Sky id={id} />
      <g transform="rotate(-8 120 160)">
        <rect x="50" y="90" width="130" height="140" rx="20" fill="#E9EDFF" />
        <path
          d="M95 200 L115 120 L135 200 M102 174 H128"
          stroke="#2D4BE0"
          stroke-width="12"
          fill="none"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </g>
      <g transform="rotate(8 290 160)">
        <rect x="220" y="90" width="130" height="140" rx="20" fill={`url(#${id}-gold)`} />
        <g stroke="#fff" stroke-width="10" stroke-linecap="round">
          <path d="M248 130 h74 M248 160 h74 M248 190 h46" />
        </g>
      </g>
      <path
        d="M170 160 C190 120 210 200 230 160"
        stroke={`url(#${id}-red)`}
        stroke-width="8"
        fill="none"
        stroke-dasharray="4 12"
        stroke-linecap="round"
      />
      <circle cx="200" cy="264" r="20" fill={`url(#${id}-red)`} />
      <path
        d="M190 264 l8 8 l14 -16"
        stroke="#fff"
        stroke-width="5"
        fill="none"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </>
  ),
  /** Trò chơi «Nghe và gõ»: loa phát sóng âm và bàn phím. */
  'game-listen': (id) => (
    <>
      <Sky id={id} top="#2D4BE0" bottom="#8193FF" />
      <path d="M90 100 h30 l50 -40 v170 l-50 -40 h-30z" fill={`url(#${id}-gold)`} />
      <g stroke="#E9EDFF" stroke-width="10" stroke-linecap="round" fill="none">
        <path d="M200 110 q20 35 0 70" />
        <path d="M230 90 q36 55 0 110" opacity=".75" />
        <path d="M260 70 q52 75 0 150" opacity=".5" />
      </g>
      <rect x="60" y="230" width="280" height="62" rx="12" fill="#E9EDFF" />
      <g fill="#C9D1FF">
        <rect x="74" y="242" width="34" height="18" rx="4" />
        <rect x="116" y="242" width="34" height="18" rx="4" />
        <rect x="158" y="242" width="34" height="18" rx="4" />
        <rect x="200" y="242" width="34" height="18" rx="4" />
        <rect x="242" y="242" width="34" height="18" rx="4" />
        <rect x="284" y="242" width="40" height="18" rx="4" />
        <rect x="116" y="266" width="160" height="16" rx="4" />
      </g>
      <rect x="158" y="242" width="34" height="18" rx="4" fill={`url(#${id}-red)`} />
    </>
  ),
  /** Trò chơi «Săn trọng âm»: dãy âm tiết, một âm được đánh dấu nhấn. */
  'game-stress': (id) => (
    <>
      <Sky id={id} top="#3D5BF0" bottom="#A3B0FF" />
      <g fill="#E9EDFF">
        <rect x="40" y="150" width="96" height="80" rx="18" />
        <rect x="264" y="150" width="96" height="80" rx="18" />
      </g>
      <rect x="152" y="140" width="96" height="100" rx="18" fill={`url(#${id}-gold)`} />
      <g fill="#2D4BE0" opacity=".55">
        <circle cx="88" cy="190" r="16" />
        <circle cx="312" cy="190" r="16" />
      </g>
      <circle cx="200" cy="190" r="22" fill="#fff" />
      <path
        d="M190 70 l26 -30"
        stroke={`url(#${id}-red)`}
        stroke-width="14"
        stroke-linecap="round"
      />
      <circle
        cx="200"
        cy="190"
        r="46"
        fill="none"
        stroke="#E63946"
        stroke-width="6"
        stroke-dasharray="10 10"
      />
      <path d="M0 270 H400 V320 H0z" fill="#1F36B8" />
    </>
  ),
  /** Trò chơi «Chuỗi cách»: sáu ô nối thành chuỗi, một ô đang điền. */
  'game-cases': (id) => (
    <>
      <Sky id={id} top="#3D5BF0" bottom="#A3B0FF" />
      <path
        d="M70 130 H330 M70 210 H330"
        stroke="#E9EDFF"
        stroke-width="8"
        stroke-linecap="round"
        opacity=".6"
      />
      <g fill="#E9EDFF">
        <rect x="44" y="104" width="64" height="52" rx="14" />
        <rect x="168" y="104" width="64" height="52" rx="14" />
        <rect x="292" y="104" width="64" height="52" rx="14" />
        <rect x="44" y="184" width="64" height="52" rx="14" />
        <rect x="292" y="184" width="64" height="52" rx="14" />
      </g>
      <rect x="160" y="176" width="80" height="68" rx="16" fill={`url(#${id}-gold)`} />
      <g fill="#2D4BE0" opacity=".55">
        <rect x="58" y="124" width="36" height="12" rx="6" />
        <rect x="182" y="124" width="36" height="12" rx="6" />
        <rect x="306" y="124" width="36" height="12" rx="6" />
        <rect x="58" y="204" width="36" height="12" rx="6" />
      </g>
      <rect x="196" y="196" width="6" height="30" rx="3" fill="#C1121F" />
      <path d="M0 270 H400 V320 H0z" fill="#1F36B8" />
    </>
  ),
  /** Trò chơi «Động từ chuyển động»: đường đi khứ hồi giữa nhà và lá cờ, người đi bộ, xe buýt, máy bay. */
  'game-motion': (id) => (
    <>
      <Sky id={id} top="#2D4BE0" bottom="#8193FF" />
      <path d="M70 196 l34 -34 l34 34 v40 h-68z" fill="#E9EDFF" />
      <rect x="94" y="206" width="20" height="30" rx="3" fill="#2D4BE0" opacity=".55" />
      <path d="M318 236 V140" stroke="#E9EDFF" stroke-width="8" stroke-linecap="round" />
      <path d="M318 140 l48 18 l-48 18z" fill={`url(#${id}-red)`} />
      <g
        stroke="#E9EDFF"
        stroke-width="7"
        fill="none"
        stroke-linecap="round"
        stroke-dasharray="4 14"
      >
        <path d="M150 178 Q228 120 300 168" />
        <path d="M300 220 Q228 262 150 226" />
      </g>
      <path d="M290 156 l14 14 l-20 4z" fill="#E9EDFF" />
      <path d="M160 238 l-14 -10 l18 -8z" fill="#E9EDFF" />
      <g transform="translate(262 100) scale(-1 1)" fill={`url(#${id}-gold)`}>
        <path d="M0 34 l26 -4 l16 -26 h8 l-8 26 l20 -2 l6 -10 h6 l-4 14 l4 14 h-6 l-6 -10 l-20 -2 l8 26 h-8 l-16 -26 l-26 -4z" />
      </g>
      <g transform="translate(176 186)">
        <rect x="0" y="0" width="70" height="38" rx="10" fill={`url(#${id}-gold)`} />
        <rect x="8" y="7" width="16" height="13" rx="3" fill="#E9EDFF" />
        <rect x="30" y="7" width="16" height="13" rx="3" fill="#E9EDFF" />
        <rect x="52" y="7" width="11" height="20" rx="3" fill="#E9EDFF" />
        <circle cx="18" cy="40" r="7" fill="#1F36B8" />
        <circle cx="52" cy="40" r="7" fill="#1F36B8" />
      </g>
      <path d="M0 262 H400 V320 H0z" fill="#1F36B8" />
    </>
  ),
  /** Trò chơi «Hội thoại nhập vai»: hai người đối diện, hai bong bóng lời thoại, một bong bóng có ba lựa chọn. */
  'game-roleplay': (id) => (
    <>
      <Sky id={id} top="#2D4BE0" bottom="#8193FF" />
      <g fill="#E9EDFF">
        <circle cx="96" cy="166" r="24" />
        <path d="M58 256 q4 -56 38 -56 q34 0 38 56z" />
        <circle cx="304" cy="166" r="24" />
        <path d="M266 256 q4 -56 38 -56 q34 0 38 56z" />
      </g>
      <path d="M78 156 q18 -26 40 -4 q-20 -8 -40 4z" fill="#1F36B8" opacity=".55" />
      <path d="M284 154 q20 -24 40 0 v-10 q-20 -18 -40 10z" fill="#1F36B8" opacity=".55" />
      <g>
        <rect x="60" y="84" width="116" height="48" rx="16" fill={`url(#${id}-gold)`} />
        <path d="M92 130 l-6 18 l20 -18z" fill={`url(#${id}-gold)`} />
        <g fill="#1F36B8" opacity=".7">
          <rect x="76" y="100" width="64" height="7" rx="3.5" />
          <rect x="76" y="113" width="44" height="7" rx="3.5" />
        </g>
      </g>
      <g>
        <rect x="216" y="62" width="128" height="76" rx="16" fill="#E9EDFF" />
        <path d="M306 136 l10 18 l6 -18z" fill="#E9EDFF" />
        <g fill="#2D4BE0">
          <rect x="230" y="74" width="100" height="14" rx="7" />
          <rect x="230" y="93" width="100" height="14" rx="7" opacity=".55" />
          <rect x="230" y="112" width="100" height="14" rx="7" opacity=".55" />
        </g>
        <path
          d="M236 81 l4 4 l8 -8"
          stroke="#E9EDFF"
          stroke-width="3"
          fill="none"
          stroke-linecap="round"
        />
      </g>
      <path d="M0 262 H400 V320 H0z" fill="#1F36B8" />
    </>
  ),
};

export default ART;

/**
 * Vùng chính của từng hình theo chiều dọc [y trên, y dưới] trên khung 400 × 320: nhân vật, vật thể chính.
 * Illustration.tsx dời khung nhìn để vùng này luôn hiện trọn; test e2e kiểm tra ở mọi khung thật.
 * Cao tối đa 172: dải nhìn thấy ở khung thấp nhất (thẻ Hôm nay trên điện thoại, 343 × 150) cao khoảng 175.
 */
export const FOCUS: Record<ArtName, readonly [number, number]> = {
  dome: [58, 230],
  alphabet: [70, 238],
  family: [72, 236],
  cafe: [78, 230],
  station: [92, 250],
  school: [70, 242],
  winter: [100, 262],
  food: [110, 255],
  city: [85, 255],
  market: [100, 258],
  nature: [70, 240],
  greeting: [70, 242],
  desk: [66, 228],
  home: [70, 240],
  morning: [52, 224],
  speech: [60, 232],
  shop: [85, 252],
  clock: [70, 242],
  leisure: [70, 242],
  dorm: [85, 255],
  bus: [88, 258],
  books: [95, 262],
  hobby: [52, 224],
  clinic: [60, 232],
  weather: [45, 217],
  birthday: [70, 242],
  clothes: [70, 242],
  room: [80, 252],
  university: [70, 242],
  work: [95, 255],
  portrait: [65, 237],
  suitcase: [75, 247],
  gifts: [95, 262],
  friends: [85, 257],
  map: [60, 232],
  phone: [75, 247],
  stall: [80, 250],
  neighbors: [70, 242],
  newyear: [70, 242],
  chores: [95, 240],
  summer: [90, 258],
  recipe: [75, 247],
  skills: [70, 242],
  commute: [85, 257],
  voyage: [80, 252],
  moving: [80, 252],
  guests: [85, 257],
  compare: [110, 282],
  forecast: [78, 222],
  message: [60, 232],
  appointment: [85, 230],
  space: [100, 272],
  interview: [100, 270],
  countries: [80, 252],
  metro: [70, 242],
  'game-match': [85, 257],
  'game-listen': [100, 272],
  'game-stress': [75, 245],
  'game-cases': [95, 245],
  'game-motion': [85, 245],
  'game-roleplay': [62, 234],
};
