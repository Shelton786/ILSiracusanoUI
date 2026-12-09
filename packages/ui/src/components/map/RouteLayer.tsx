import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { EASE } from '../../lib/anim';
import type { MarkerItem, RouteItem } from '../../types';

/**
 * 路线层：标记之间的橙色虚线。
 *
 * visible 打开时淡入（0.45s），关闭时淡出（0.2s）。
 * 虚线用 pathLength 描线会和 strokeDasharray 冲突，所以只做整体显现。
 */
export interface RouteLayerProps {
  items: Pick<MarkerItem, 'id' | 'x' | 'y'>[];
  routes: RouteItem[];
  visible?: boolean;
  /** 世界尺寸（SVG 画布大小），需与 MapCanvas 的 worldSize 一致 */
  worldSize: { w: number; h: number };
}

export function RouteLayer({ items, routes, visible = true, worldSize }: RouteLayerProps) {
  const d = useMemo(() => {
    const byId = new Map(items.map((n) => [n.id, n]));
    return routes
      .map((r) => {
        const a = byId.get(r.from);
        const b = byId.get(r.to);
        return a && b ? `M${a.x} ${a.y}L${b.x} ${b.y}` : '';
      })
      .join('');
  }, [items, routes]);

  if (!d) return null;

  return (
    <svg
      width={worldSize.w}
      height={worldSize.h}
      viewBox={`0 0 ${worldSize.w} ${worldSize.h}`}
      className="pointer-events-none absolute inset-0"
      aria-hidden="true"
    >
      <motion.path
        d={d}
        fill="none"
        stroke="var(--accent-orange)"
        strokeWidth={2.4}
        strokeDasharray="9 7"
        initial={{ opacity: 0 }}
        animate={{
          opacity: visible ? 0.85 : 0,
          transition: { duration: visible ? 0.45 : 0.2, ease: EASE },
        }}
      />
    </svg>
  );
}
