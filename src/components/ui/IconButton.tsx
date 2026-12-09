import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { useLayout } from '../../lib/viewport';
import { T } from '../../lib/anim';

type Size = 'sm' | 'md' | 'lg';

const SIZE: Record<Size, string> = {
  sm: 'h-9 w-9 p-1',
  md: 'h-12 w-12 p-1.5',
  lg: 'h-16 w-16 p-2',
};

/** 触屏把点击区放大到 44px 以上 */
const SIZE_COARSE: Record<Size, string> = {
  sm: 'h-11 w-11 p-1.5',
  md: 'h-12 w-12 p-1.5',
  lg: 'h-16 w-16 p-2',
};

const ICON: Record<Size, string> = {
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-6 w-6',
};

/**
 * 圆形图标按钮。
 * 样式对齐录屏右侧按钮栈：深色外环 + 白色内盘 + 黑色图标；激活时内盘变蓝。
 * 触屏没有 hover，只保留按下回弹。
 */
export function IconButton({
  label,
  active = false,
  size = 'md',
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  size?: Size;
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
      className={`focus-ring pointer-events-auto rounded-full border-2 border-white/25 bg-[rgba(10,12,15,0.78)] transition-colors hover:border-white/60 ${
        (coarse ? SIZE_COARSE : SIZE)[size]
      }`}
    >
      <span
        className={`grid h-full w-full place-items-center rounded-full transition-colors ${
          active ? 'bg-accent-blue text-white' : 'bg-[#f2f4f6] text-bg-0'
        }`}
      >
        <span className={ICON[size]}>{children}</span>
      </span>
    </motion.button>
  );
}
