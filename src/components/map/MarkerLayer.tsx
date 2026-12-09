import { useAppStore } from '../../store/useAppStore';
import { LocationMarker } from './LocationMarker';
import type { LocationNode, ViewMode } from '../../types';

/**
 * 标记层。
 *
 * key 包含 replayKey 与 variant：
 *   replayKey 变化 → 「再次回顾」重播入场
 *   variant 变化  → 切换视图时标记重新错峰入场（对齐录屏切视图时标记重排的观感）
 */
export function MarkerLayer({
  nodes,
  variant,
  selectedId,
  onSelect,
}: {
  nodes: LocationNode[];
  variant: ViewMode;
  selectedId: string | null;
  onSelect: (node: LocationNode) => void;
}) {
  const replayKey = useAppStore((s) => s.replayKey);
  const hoverId = useAppStore((s) => s.hoverId);

  return (
    <div key={`${replayKey}-${variant}`} className="pointer-events-none absolute inset-0">
      {nodes.map((node, i) => (
        <LocationMarker
          key={node.id}
          node={node}
          index={i}
          variant={variant}
          selected={selectedId === node.id}
          hovered={hoverId === node.id}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}
