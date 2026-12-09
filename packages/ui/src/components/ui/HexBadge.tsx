import type { MarkerState } from '../../types';

/**
 * 六边形状态标。
 *
 * 录屏里的样式：白色描边的六边形，内层是带明暗的渐变面（像一颗切面宝石）。
 *   done   亮蓝渐变 = 已通关 / 进行中
 *   open   浅灰白渐变 = 可进入 / 即将开始
 *   locked 中灰渐变 = 未解锁 / 已结束
 *
 * 需要其它配色时传 stateColors 覆盖（每个状态给 [亮色, 暗色]）。
 *
 * 尺寸由 CSS 的 width / height 决定（.marker__hex），这里只画 100×110 的归一化图形。
 * 渐变 id 按状态区分，同一页面出现多个同状态徽标时不会互相覆盖（它们共用同一个渐变定义）。
 */
export function HexBadge({
  state,
  className = '',
  stateColors = DEFAULT_FILL,
}: {
  state: MarkerState;
  className?: string;
  stateColors?: Record<MarkerState, [string, string]>;
}) {
  const [light, dark] = stateColors[state];
  // 用颜色值做 id，避免同一页面多个 HexBadge 用了不同配色表时互相覆盖渐变定义
  const id = `hex-${state}-${light.replace('#', '')}-${dark.replace('#', '')}`;

  return (
    <svg viewBox="0 0 100 110" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={light} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
      </defs>
      {/* 外层：白色描边 + 深色底 */}
      <polygon
        points="50,3 97,28 97,82 50,107 3,82 3,28"
        fill="rgba(16, 19, 23, 0.92)"
        stroke="#f2f4f6"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      {/* 内层：渐变面 */}
      <polygon points="50,15 86,34 86,76 50,95 14,76 14,34" fill={`url(#${id})`} />
      {/* 高光：上半块更亮的切面 */}
      <polygon points="50,15 86,34 50,52 14,34" fill="rgba(255, 255, 255, 0.28)" />
    </svg>
  );
}

const DEFAULT_FILL: Record<MarkerState, [string, string]> = {
  done: ['#5fd0f7', '#1c8fd0'],
  open: ['#fbfcfd', '#c3c9d0'],
  locked: ['#8d96a0', '#5c646d'],
};
