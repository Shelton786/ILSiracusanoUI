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

/** 返回：粗描边圆头折线（对齐录屏左上角） */
export const BackIcon = (props: IconProps) => (
  <svg {...base(props)} strokeWidth={2.6}>
    <path d="M15 5l-7 7 7 7" />
  </svg>
);

/** 主页：实心房子（对齐录屏导航条右侧） */
export const HomeIcon = (props: IconProps) => (
  <svg {...base(props)} stroke="none" fill="currentColor">
    <path d="M12 3.2L2.8 11.4h2.9v8.4h4.6v-5h3.4v5h4.6v-8.4h2.9z" />
  </svg>
);

/** 侦察：双筒望远镜（按钮栈第 1 枚） */
export const ScopeIcon = (props: IconProps) => (
  <svg {...base(props)} stroke="none" fill="currentColor">
    <path d="M2.5 9.2h6.2l1.9 1.7v2.2l-1.9 1.7H2.5z" />
    <path d="M21.5 9.2h-6.2l-1.9 1.7v2.2l1.9 1.7h6.2z" />
    <rect x="9.6" y="10.2" width="4.8" height="3.6" />
    <rect x="5.2" y="14.8" width="3" height="2.6" />
    <rect x="15.8" y="14.8" width="3" height="2.6" />
  </svg>
);

/** 定位：四向对角箭头（按钮栈第 2 枚） */
export const CrosshairIcon = (props: IconProps) => (
  <svg {...base(props)} strokeWidth={2.6}>
    <path d="M5.5 5.5l4.6 4.6M18.5 5.5l-4.6 4.6M5.5 18.5l4.6-4.6M18.5 18.5l-4.6-4.6" />
    <path d="M5.5 10.2V5.5h4.7M18.5 10.2V5.5h-4.7M5.5 13.8v4.7h4.7M18.5 13.8v4.7h-4.7" />
  </svg>
);

/** EX 筛选：箱子 + EX 字样（按钮栈第 3 枚） */
export const BoxExIcon = (props: IconProps) => (
  <svg {...base(props)} stroke="none" fill="currentColor">
    <path d="M3 4.5h18v2.6H3z" />
    <path d="M4.4 8h15.2v6.6H4.4z" />
    <text
      x="12"
      y="21.4"
      fontSize="7.4"
      fontWeight="800"
      fontStyle="italic"
      textAnchor="middle"
      fontFamily="var(--font-sans)"
    >
      EX
    </text>
  </svg>
);

/** 观测：城堡塔（按钮栈第 4 枚） */
export const CastleIcon = (props: IconProps) => (
  <svg {...base(props)} stroke="none" fill="currentColor">
    <path
      fillRule="evenodd"
      d="M6.5 20.5V9.2H5V4.5h2.6v2h2.6v-2h1.6v2h1.6v-2h2.6v2H19V9.2h-1.5v11.3zm4.1-6.4h2.8v6.4h-2.8z"
    />
  </svg>
);

/** 复位视角：向下三角 + 底线（按钮栈底部大圆钮） */
export const CollapseIcon = (props: IconProps) => (
  <svg {...base(props)} stroke="none" fill="currentColor">
    <path d="M6 7.5h12l-6 8.2z" />
    <rect x="6" y="17.4" width="12" height="2.4" />
  </svg>
);

/** 重播：粗描边环形箭头 */
export const RefreshIcon = (props: IconProps) => (
  <svg {...base(props)} strokeWidth={2.4}>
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
