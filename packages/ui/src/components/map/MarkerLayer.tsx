import { LocationMarker } from './LocationMarker';
import type { MarkerItem, MarkerState, MarkerVariant } from '../../types';

/**
 * 标记层。
 *
 * replayKey 与 variant 参与 key：
 *   replayKey 变化 → 重播入场（「再次回顾」）
 *   variant 变化  → 切换视图时标记重新错峰入场（对齐录屏切视图时标记重排的观感）
 *
 * 列表 → 地图的悬停联动由使用方通过 hoveredId 传入，本组件不持有状态。
 */
export interface MarkerLayerProps {
  items: MarkerItem[];
  variant: MarkerVariant;
  selectedId?: string | null;
  hoveredId?: string | null;
  /** 被筛选排除的标记 id（变暗显示） */
  dimmedIds?: ReadonlySet<string>;
  /** 变化时重播入场动画 */
  replayKey?: number | string;
  onSelect?: (item: MarkerItem) => void;
  onHover?: (id: string | null) => void;
  stateColors?: Record<MarkerState, [string, string]>;
}

export function MarkerLayer({
  items,
  variant,
  selectedId = null,
  hoveredId = null,
  dimmedIds,
  replayKey = 0,
  onSelect,
  onHover,
  stateColors,
}: MarkerLayerProps) {
  return (
    <div key={`${replayKey}-${variant}`} className="pointer-events-none absolute inset-0">
      {items.map((item, i) => (
        <LocationMarker
          key={item.id}
          item={item}
          index={i}
          variant={variant}
          selected={selectedId === item.id}
          hovered={hoveredId === item.id}
          dimmed={dimmedIds?.has(item.id) ?? false}
          onSelect={onSelect}
          onHover={onHover}
          stateColors={stateColors}
        />
      ))}
    </div>
  );
}
