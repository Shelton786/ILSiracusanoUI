import { motion } from 'framer-motion';
import { useMapApi } from './MapCanvas';
import { useAppStore } from '../../store/useAppStore';
import { T } from '../../lib/anim';
import { IconButton } from '../ui/IconButton';
import { CrosshairIcon, FitIcon, RotorIcon, ScopeIcon } from '../ui/icons';
import type { LocationNode } from '../../types';

/**
 * 右侧竖排按钮栈（对齐录屏的 4 枚图标钮 + 底部大圆钮）。
 * 另补两枚缩放钮：触屏没有滚轮，需要显式的缩放入口（双指缩放也已支持）。
 * 横屏矮屏高度不够，隐藏缩放钮，只留复位。
 */
export function MapControls({ nodes }: { nodes: LocationNode[] }) {
  const api = useMapApi();
  const showLabels = useAppStore((s) => s.showLabels);
  const showRoutes = useAppStore((s) => s.showRoutes);
  const onlyEx = useAppStore((s) => s.onlyEx);
  const nodeId = useAppStore((s) => s.nodeId);
  const toggleLabels = useAppStore((s) => s.toggleLabels);
  const toggleRoutes = useAppStore((s) => s.toggleRoutes);
  const toggleEx = useAppStore((s) => s.toggleEx);

  /** 定位：有聚焦地点就飞过去，没有就回到初始视角 */
  const locate = () => {
    const node = nodes.find((n) => n.id === nodeId);
    if (node) {
      api.flyTo(node.geo, { minScale: 0.95, offsetY: 70 });
    } else {
      api.reset();
    }
  };

  return (
    // 定位与垂直居中放在外层：motion 会写内联 transform，会盖掉 Tailwind 的 -translate-y-1/2
    <div className="pointer-events-none absolute top-1/2 right-3 z-20 -translate-y-1/2 sm:right-5">
      <motion.div
        initial={{ opacity: 0, x: 18 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 18 }}
        transition={T.base}
        className="flex flex-col items-center gap-3"
      >
      <IconButton label="侦察：展开或收起全部地点标签" active={showLabels} onClick={toggleLabels}>
        <RotorIcon />
      </IconButton>

      <IconButton label="定位：回到当前聚焦的地点" onClick={locate}>
        <CrosshairIcon />
      </IconButton>

      <IconButton label="EX：只显示含挑战内容的地点" active={onlyEx} onClick={toggleEx}>
        <span className="font-serif text-[11px] leading-none font-bold tracking-tight">EX</span>
      </IconButton>

      <IconButton label="观测：显示或隐藏路线" active={showRoutes} onClick={toggleRoutes}>
        <ScopeIcon />
      </IconButton>

      <span className="controls-zoom my-1 h-px w-6 bg-white/20" />

      <div className="controls-zoom flex flex-col items-center gap-3">
        <IconButton label="放大" size="sm" onClick={() => api.zoomBy(1.25)}>
          <span className="text-base leading-none font-medium">+</span>
        </IconButton>
        <IconButton label="缩小" size="sm" onClick={() => api.zoomBy(0.8)}>
          <span className="text-base leading-none font-medium">−</span>
        </IconButton>
      </div>

      <IconButton label="复位视角" size="lg" onClick={api.reset}>
        <FitIcon />
      </IconButton>
      </motion.div>
    </div>
  );
}
