import type { ArtKind } from '../../types';

/**
 * 程序化美术卡。
 *
 * 每个地点一张 64×64 的抽象图形，全部用 SVG 基本图形拼出来，
 * 不使用任何外部图片。风格上对齐录屏里"高饱和色块 + 徽记 + 少量文字"的卡片语言。
 */
export function ArtCard({ art }: { art: ArtKind }) {
  return (
    <svg
      viewBox="0 0 64 64"
      preserveAspectRatio="xMidYMid slice"
      className="block h-full w-full"
      aria-hidden="true"
    >
      {ART[art]}
    </svg>
  );
}

const SERIF = 'var(--font-serif)';
const SANS = 'var(--font-sans)';

const ART: Record<ArtKind, JSX.Element> = {
  // 沃罗西尼市政府中心：藏青底 + 菱形徽记
  gov: (
    <>
      <rect width="64" height="64" fill="#16284a" />
      <path d="M32 7 55 32 32 57 9 32Z" fill="none" stroke="#e8eef7" strokeWidth="3" />
      <path d="M32 17 45 32 32 47 19 32Z" fill="#e8eef7" />
      <path d="M32 25 39 32 32 39 25 32Z" fill="#16284a" />
      <text x="32" y="61" fontSize="6.5" fill="#e8eef7" textAnchor="middle" fontFamily={SERIF} letterSpacing="1">
        VOLSINII
      </text>
    </>
  ),

  // 露珠花店：墨绿底 + 金色花
  florist: (
    <>
      <rect width="64" height="64" fill="#17362a" />
      <path d="M24 35V58M40 30V58M36 48V58" stroke="#3f7a5c" strokeWidth="2.4" />
      <circle cx="24" cy="26" r="9" fill="#d9a531" />
      <circle cx="40" cy="22" r="7" fill="#e8bd4a" />
      <circle cx="36" cy="40" r="8" fill="#c98f22" />
      <circle cx="24" cy="26" r="3" fill="#17362a" />
      <circle cx="40" cy="22" r="2.4" fill="#17362a" />
      <circle cx="36" cy="40" r="2.6" fill="#17362a" />
    </>
  ),

  // 洗车店：黄蓝双色 + AUTO
  auto: (
    <>
      <rect width="64" height="64" fill="#e0b020" />
      <rect y="38" width="64" height="26" fill="#1c5aa6" />
      <rect x="6" y="10" width="52" height="5" fill="#1c5aa6" />
      <text x="32" y="31" fontSize="13" fontWeight="700" fill="#1c5aa6" textAnchor="middle" fontFamily={SANS}>
        AUTO
      </text>
      <text x="32" y="53" fontSize="7" fill="#ffffff" textAnchor="middle" fontFamily={SANS} letterSpacing="1">
        LAVAGGIO
      </text>
    </>
  ),

  // 咖啡店：深棕底 + 白杯
  cafe: (
    <>
      <rect width="64" height="64" fill="#241813" />
      <path d="M18 26h26v14a10 10 0 0 1-10 10h-6a10 10 0 0 1-10-10z" fill="#f2f4f6" />
      <path d="M44 30h5a5 5 0 0 1 0 10h-5" fill="none" stroke="#f2f4f6" strokeWidth="3" />
      <path d="M25 20q4-6 0-12M33 20q4-6 0-12" stroke="#c98f22" strokeWidth="2.4" fill="none" />
      <rect x="14" y="54" width="34" height="3" fill="#c98f22" />
    </>
  ),

  // 沃罗西尼大饭店：红底 + HOTEL
  hotel: (
    <>
      <rect width="64" height="64" fill="#a8162a" />
      <path d="M32 8 45 21 32 34 19 21Z" fill="none" stroke="#ffffff" strokeWidth="2.4" />
      <text x="32" y="48" fontSize="11" fontWeight="700" fill="#ffffff" textAnchor="middle" fontFamily={SERIF} letterSpacing="1.5">
        HOTEL
      </text>
      <text x="32" y="58" fontSize="6.5" fill="#ffffff" textAnchor="middle" fontFamily={SERIF} letterSpacing="1.5" opacity="0.85">
        GRAND
      </text>
    </>
  ),

  // 新城区大街：橙绿撞色 + 黑色道路箭头（录屏里最有辨识度的一张）
  street: (
    <>
      <rect width="64" height="64" fill="#f0621f" />
      <rect x="34" width="30" height="30" fill="#2ec4a6" />
      <path d="M0 44 64 30v14L0 58z" fill="#111417" />
      <path d="M8 41 24 36M8 49 24 44" stroke="#ffffff" strokeWidth="3" />
      <path d="M40 18h14M48 12l6 6-6 6" stroke="#111417" strokeWidth="3" fill="none" />
    </>
  ),

  // 马蒂诺披萨：橙底 + 披萨角
  pizza: (
    <>
      <rect width="64" height="64" fill="#e2712b" />
      <path d="M32 11 55 50q-23 9-46 0z" fill="#f5d67b" stroke="#a8471a" strokeWidth="2.4" />
      <circle cx="28" cy="38" r="4" fill="#c8102e" />
      <circle cx="38" cy="44" r="3.4" fill="#c8102e" />
      <circle cx="34" cy="28" r="3" fill="#2f6b3f" />
    </>
  ),

  // 公园：绿底 + 树冠
  park: (
    <>
      <rect width="64" height="64" fill="#27523d" />
      <rect x="30" y="42" width="4" height="16" fill="#4a3a2a" />
      <circle cx="22" cy="30" r="13" fill="#3a7a5a" />
      <circle cx="42" cy="26" r="11" fill="#448a66" />
      <circle cx="34" cy="42" r="10" fill="#2f684c" />
    </>
  ),

  // 米兰剧场外：黑底 + 衬线字
  theater: (
    <>
      <rect width="64" height="64" fill="#0e1013" />
      <text x="32" y="29" fontSize="11" fill="#f2f4f6" textAnchor="middle" fontFamily={SERIF} letterSpacing="1">
        TEATRO
      </text>
      <text x="32" y="42" fontSize="8.5" fill="#f2f4f6" textAnchor="middle" fontFamily={SERIF} letterSpacing="2">
        MILANO
      </text>
      <rect x="14" y="48" width="36" height="1.4" fill="#c8102e" />
    </>
  ),

  // 沃罗西尼监狱：暗红底 + 菱形铁栏
  prison: (
    <>
      <rect width="64" height="64" fill="#4f1020" />
      <path d="M32 7 53 32 32 57 11 32Z" fill="none" stroke="#f2f4f6" strokeWidth="2.6" />
      <path d="M24 24v16M32 19v26M40 24v16" stroke="#f2f4f6" strokeWidth="2.6" />
    </>
  ),

  // 沃罗西尼法庭：暗红底 + 天平
  court: (
    <>
      <rect width="64" height="64" fill="#641322" />
      <path d="M32 12v38M20 50h24M14 22h36" stroke="#f2f4f6" strokeWidth="2.6" />
      <path d="M14 22 8 36h12zM50 22 44 36h12z" fill="#f2f4f6" />
    </>
  ),

  // 医院：红底 + 白十字
  hospital: (
    <>
      <rect width="64" height="64" fill="#c8102e" />
      <rect x="26" y="12" width="12" height="40" fill="#ffffff" />
      <rect x="12" y="26" width="40" height="12" fill="#ffffff" />
    </>
  ),
};
