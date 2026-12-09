import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { WORLD_H, WORLD_W } from '../../lib/world';
import { useAppStore } from '../../store/useAppStore';
import { EASE } from '../../lib/anim';
import type { LocationNode, Route } from '../../types';

/**
 * 路线层：地点之间的橙色虚线。
 * 「观测」打开时沿路径描出来（0.45s），关闭时淡出。
 */
export function RouteLayer({ nodes, routes }: { nodes: LocationNode[]; routes: Route[] }) {
  const showRoutes = useAppStore((s) => s.showRoutes);

  const d = useMemo(() => {
    const byId = new Map(nodes.map((n) => [n.id, n]));
    return routes
      .map((r) => {
        const a = byId.get(r.from);
        const b = byId.get(r.to);
        return a && b ? `M${a.x} ${a.y}L${b.x} ${b.y}` : '';
      })
      .join('');
  }, [nodes, routes]);

  if (!d) return null;

  return (
    <svg
      width={WORLD_W}
      height={WORLD_H}
      viewBox={`0 0 ${WORLD_W} ${WORLD_H}`}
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
          opacity: showRoutes ? 0.85 : 0,
          // 虚线用 pathLength 描线会和 strokeDasharray 冲突，所以只在淡入时做整体显现
          transition: { duration: showRoutes ? 0.45 : 0.2, ease: EASE },
        }}
      />
    </svg>
  );
}
