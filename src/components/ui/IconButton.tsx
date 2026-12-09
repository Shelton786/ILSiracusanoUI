import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { useLayout } from '../../lib/viewport';
import { T } from '../../lib/anim';

/**
 * 圆形图标按钮。
 *
 * 样式对齐录屏右侧按钮栈：深色外环 + 白色内盘 + 黑色图标（激活时内盘变蓝）。
 * 内外两层都用 grid place-items-center，图标严格居中，不会因为图标自身长宽比而偏。
 * 触屏没有 hover，只保留按下回弹；点击区放大到 56px 以上。
 */
export function IconButton({
  label,
  active = false,
  large = false,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  /** 底部大圆钮：深色底 + 白色粗环 + 白色图标 */
  large?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  const { coarse } = useLayout();

  return (
    <motion.button
      type="button"
      aria-label={label}
      aria-pressed={active}
      title={label}
      onClick={onClick}
      whileHover={coarse ? undefined : { scale: 1.06 }}
      whileTap={{ scale: 0.94 }}
      transition={T.fast}
      className={`focus-ring map-btn pointer-events-auto ${large ? 'map-btn--lg' : ''}`}
      data-active={active ? 'true' : undefined}
    >
      <span className="map-btn__disc">{children}</span>
    </motion.button>
  );
}
