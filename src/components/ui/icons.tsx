/** 界面图标。全部手绘 SVG，用 currentColor 跟随文字颜色。 */
import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

const base = (props: IconProps) => ({
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  ...props,
});

/** 返回 */
export const BackIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M15 5l-7 7 7 7" />
  </svg>
);

/** 主页：几何线框房子 */
export const HomeIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M3 11.5L12 4l9 7.5" />
    <path d="M6 10.5V20h12v-9.5" />
    <path d="M10 20v-5h4v5" />
  </svg>
);

/** 侦察：旋翼 */
export const RotorIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <circle cx="12" cy="12" r="2" />
    <path d="M12 10V4.5M12 14v5.5M10 12H4.5M14 12h5.5" />
    <path d="M12 4.5l2.5 3M12 19.5l-2.5-3M4.5 12l3-2.5M19.5 12l-3 2.5" />
  </svg>
);

/** 定位：四向汇聚箭头 */
export const CrosshairIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M12 3v5M12 21v-5M3 12h5M21 12h-5" />
    <path d="M9.5 6.5L12 9l2.5-2.5M9.5 17.5L12 15l2.5 2.5M6.5 9.5L9 12l-2.5 2.5M17.5 9.5L15 12l2.5 2.5" />
  </svg>
);

/** 观测：望远镜 */
export const ScopeIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M4 9h7l2 2v2l-2 2H4z" />
    <path d="M20 9h-7l-2 2v2l2 2h7z" />
    <path d="M9 15v2M15 15v2" />
  </svg>
);

/** 复位视角 */
export const FitIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
  </svg>
);

/** 重播 */
export const RefreshIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M20 12a8 8 0 1 1-2.6-5.9" />
    <path d="M20 4v5h-5" />
  </svg>
);

/** 定位针（地点说明面板左侧的菱形针） */
export const PinIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M12 21s6.5-6.2 6.5-11a6.5 6.5 0 1 0-13 0c0 4.8 6.5 11 6.5 11z" />
    <circle cx="12" cy="10" r="2.4" />
  </svg>
);

/** 对勾 */
export const CheckIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

/** 闪电（理智） */
export const BoltIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M13 3L5.5 13.5H11L10 21l7.5-10.5H12L13 3z" fill="currentColor" />
  </svg>
);

/** 行动（行动前 / 行动后关卡的徽章） */
export const ActionIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
    <path d="M12 8.5v7M8.5 12h7" />
  </svg>
);

/** 幕间（书页） */
export const BookIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M4 5.5c2.5-1 5-1 8 .5 3-1.5 5.5-1.5 8-.5v12c-2.5-1-5-1-8 .5-3-1.5-5.5-1.5-8-.5z" />
    <path d="M12 6v12" />
  </svg>
);

/** 敌方情报 */
export const SkullIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M12 3.5c-4 0-6.5 2.8-6.5 6.2 0 2 .9 3.4 2 4.3V17h9v-3c1.1-.9 2-2.3 2-4.3 0-3.4-2.5-6.2-6.5-6.2z" />
    <circle cx="9.3" cy="10.5" r="1.3" />
    <circle cx="14.7" cy="10.5" r="1.3" />
    <path d="M10 20v-3M14 20v-3" />
  </svg>
);

/** 地图缩略 */
export const MapIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M3.5 6.5l5.5-2 6 2 5.5-2v13l-5.5 2-6-2-5.5 2z" />
    <path d="M9 4.5v13M15 6.5v13" />
  </svg>
);

/** 报酬（礼盒） */
export const GiftIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M4 10h16v9.5H4z" />
    <path d="M3 7h18v3H3z" />
    <path d="M12 7v12.5" />
    <path d="M12 7c-1.5-3.5-5-3-4.5-.5S12 7 12 7zM12 7c1.5-3.5 5-3 4.5-.5S12 7 12 7z" />
  </svg>
);

/** 菱形（剧情分支） */
export const DiamondIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M12 3l9 9-9 9-9-9 9-9z" fill="currentColor" />
  </svg>
);

/** 向下推进箭头（线索之间的 ▼） */
export const StepDownIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M6 9l6 6 6-6" />
  </svg>
);

/** 物品（剧情层底部的圆形物品钮） */
export const BoxIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M3.5 8L12 4l8.5 4v8L12 20l-8.5-4z" />
    <path d="M3.5 8L12 12l8.5-4M12 12v8" />
  </svg>
);

/** 三连箭头（列表选中指示 ▶▶▶） */
export const TripleArrowIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M4 6l5 6-5 6zM10 6l5 6-5 6zM16 6l5 6-5 6z" fill="currentColor" />
  </svg>
);

/** 关闭 */
export const CloseIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

/** 折叠箭头（底部面板的展开/收起） */
export const ChevronIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M6 15l6-6 6 6" />
  </svg>
);
