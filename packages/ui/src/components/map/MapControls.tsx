import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { T } from '../../lib/anim';
import { IconButton } from '../ui/IconButton';

/**
 * 右侧竖排按钮栈的容器。
 *
 * 样式与布局对齐录屏：4 枚小钮 + 底部 1 枚大圆钮，垂直居中贴右。
 * 按钮的语义（侦察 / EX / 观测……）是题材相关的，所以本组件只管排列，
 * 具体按钮由使用方通过 items 传进来。
 *
 * 注意：垂直居中放在外层普通 div 上 —— motion 会写内联 transform，
 * 会盖掉 Tailwind 的 -translate-y-1/2。
 */
export interface MapControlItem {
  id: string;
  /** 无障碍标签，同时作为 title */
  label: string;
  icon: ReactNode;
  active?: boolean;
  onClick: () => void;
}

export interface MapControlsProps {
  items: MapControlItem[];
  /** 底部大圆钮（复位视角）。不传则只渲染小钮 */
  primary?: {
    label: string;
    icon: ReactNode;
    onClick: () => void;
  };
  /** 触屏 / 窄屏下隐藏整组按钮 */
  hidden?: boolean;
}

export function MapControls({ items, primary, hidden = false }: MapControlsProps) {
  if (hidden) return null;

  return (
    <div className="pointer-events-none absolute top-1/2 right-4 z-20 -translate-y-1/2">
      <motion.div
        initial={{ opacity: 0, x: 18 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 18 }}
        transition={T.base}
        className="flex flex-col items-center gap-3.5"
      >
        {items.map((item) => (
          <IconButton
            key={item.id}
            label={item.label}
            active={item.active}
            onClick={item.onClick}
          >
            {item.icon}
          </IconButton>
        ))}

        {primary && (
          <IconButton label={primary.label} large onClick={primary.onClick}>
            {primary.icon}
          </IconButton>
        )}
      </motion.div>
    </div>
  );
}
