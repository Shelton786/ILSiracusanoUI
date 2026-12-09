import { motion } from 'framer-motion';
import { useMapApi } from './MapCanvas';
import { useAppStore } from '../../store/useAppStore';
import { T } from '../../lib/anim';
import { IconButton } from '../ui/IconButton';
import { BoxExIcon, CastleIcon, CollapseIcon, CrosshairIcon, ScopeIcon } from '../ui/icons';
import type { LocationNode } from '../../types';

/**
 * 右侧竖排按钮栈。
 *
 * 数量与图标都照录屏：4 枚小钮 + 底部 1 枚大圆钮。
 *   侦察   双筒望远镜 —— 展开 / 收起全部地点标签
 *   定位   四向箭头   —— 飞回当前聚焦的地点（没有就回到概览）
 *   EX     箱子       —— 只显示含挑战内容的地点
 *   观测   城堡       —— 显示 / 隐藏路线
 *   大圆钮 向下三角   —— 复位视角
 *
 * 缩放靠滚轮 / 双指 / 键盘 + −，不再另加按钮（原版没有）。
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
    if (node) api.flyTo(node.geo, { minScale: 0.95, offsetY: 70 });
    else api.reset();
  };

  return (
    // 垂直居中放在外层：motion 会写内联 transform，会盖掉 Tailwind 的 -translate-y-1/2
    <div className="pointer-events-none absolute top-1/2 right-4 z-20 -translate-y-1/2">
      <motion.div
        initial={{ opacity: 0, x: 18 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 18 }}
        transition={T.base}
        className="flex flex-col items-center gap-3.5"
      >
        <IconButton label="侦察：展开或收起全部地点标签" active={showLabels} onClick={toggleLabels}>
          <ScopeIcon />
        </IconButton>

        <IconButton label="定位：回到当前聚焦的地点" onClick={locate}>
          <CrosshairIcon />
        </IconButton>

        <IconButton label="EX：只显示含挑战内容的地点" active={onlyEx} onClick={toggleEx}>
          <BoxExIcon />
        </IconButton>

        <IconButton label="观测：显示或隐藏路线" active={showRoutes} onClick={toggleRoutes}>
          <CastleIcon />
        </IconButton>

        <IconButton label="复位视角（快捷键 0）" large onClick={api.reset}>
          <CollapseIcon />
        </IconButton>
      </motion.div>
    </div>
  );
}
