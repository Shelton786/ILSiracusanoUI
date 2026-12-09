import {
  BoxExIcon,
  CastleIcon,
  CollapseIcon,
  CrosshairIcon,
  MapControls,
  ScopeIcon,
  useMapApi,
  type MapControlItem,
} from '@il-siracusano/ui';
import { useAppStore } from '../../store/useAppStore';
import type { LocationNode } from '../../types';

/**
 * 演示工程的右侧按钮栈。
 *
 * UI 包的 MapControls 只管排列与样式，按钮语义由这里给：
 *   侦察   双筒望远镜 —— 展开 / 收起全部地点标签
 *   定位   四向箭头   —— 飞回当前聚焦的地点（没有就回到概览）
 *   EX     箱子       —— 只显示含挑战内容的地点
 *   观测   城堡       —— 显示 / 隐藏路线
 *   大圆钮 向下三角   —— 复位视角
 *
 * 缩放靠滚轮 / 双指 / 键盘 + −，不再另加按钮（原版没有）。
 *
 * 必须放在 <MapCanvas> 内部：定位按钮要用地图适配器。
 */
export function DemoMapControls({ nodes }: { nodes: LocationNode[] }) {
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

  const items: MapControlItem[] = [
    {
      id: 'scout',
      label: '侦察：展开或收起全部地点标签',
      icon: <ScopeIcon />,
      active: showLabels,
      onClick: toggleLabels,
    },
    {
      id: 'locate',
      label: '定位：回到当前聚焦的地点',
      icon: <CrosshairIcon />,
      onClick: locate,
    },
    {
      id: 'ex',
      label: 'EX：只显示含挑战内容的地点',
      icon: <BoxExIcon />,
      active: onlyEx,
      onClick: toggleEx,
    },
    {
      id: 'observe',
      label: '观测：显示或隐藏路线',
      icon: <CastleIcon />,
      active: showRoutes,
      onClick: toggleRoutes,
    },
  ];

  return (
    <MapControls
      items={items}
      primary={{
        label: '复位视角（快捷键 0）',
        icon: <CollapseIcon />,
        onClick: api.reset,
      }}
    />
  );
}
