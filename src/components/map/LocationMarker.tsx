import { motion } from 'framer-motion';
import type { MouseEvent } from 'react';
import { useMapApi } from './MapCanvas';
import { useAppStore } from '../../store/useAppStore';
import { EASE, T, stagger } from '../../lib/anim';
import { ArtCard } from '../ui/ArtCard';
import { HexBadge } from '../ui/HexBadge';
import type { LocationNode, ViewMode } from '../../types';

/**
 * 地图上的一个地点标记。
 *
 * 结构：锚点（橙色同心圆）固定在地理坐标上，卡片 + 标签悬浮在锚点右上方，
 * 标签的尖角指向锚点。
 *
 * 三种形态（variant）：
 *   map    地点层：美术卡 + 名称标签；选中时放大成预览卡（layoutId 形变）
 *   stages 关卡层：只有方形美术卡 + 尖角；选中时白描边 + 常显编号
 *   story  剧情层：未探明的地点显示为问号标记
 *
 * hovered 来自左侧列表的悬停（列表 → 地图联动）：悬停时卡片白描边并强制显示标签。
 */
export function LocationMarker({
  node,
  index,
  variant,
  selected,
  hovered,
  onSelect,
}: {
  node: LocationNode;
  index: number;
  variant: ViewMode;
  selected: boolean;
  hovered: boolean;
  onSelect: (node: LocationNode) => void;
}) {
  const api = useMapApi();
  const onlyEx = useAppStore((s) => s.onlyEx);
  const showLabels = useAppStore((s) => s.showLabels);
  const setHover = useAppStore((s) => s.setHover);

  const dimmed = onlyEx && !node.ex;
  const focused = variant === 'map' && selected;
  const enter = stagger(index, 0.02, variant === 'map' ? 0.028 : 0.018);

  const onClick = (e: MouseEvent) => {
    e.stopPropagation();
    // 拖拽地图时松手在标记上，不算点击
    if (api.wasDragged()) return;
    onSelect(node);
    // 把锚点移到可用区域中心偏下，给上方的预览卡留出空间
    api.flyTo(node.geo, {
      minScale: variant === 'map' ? 0.95 : 0.8,
      offsetY: variant === 'map' ? 70 : 0,
    });
  };

  // 剧情层：未探明 → 问号标记
  if (variant === 'story' && node.unknown) {
    return (
      <div className="absolute" style={{ left: node.x, top: node.y }}>
        {/* 反向缩放放在普通 div 上：motion 会写内联 transform，会盖掉 .marker-scale */}
        <div className="marker-scale relative">
        <motion.div
          initial={{ opacity: 0, scale: 0.55, y: 10 }}
          animate={{ opacity: dimmed ? 0.3 : 1, scale: 1, y: 0 }}
          transition={enter}
        >
          <span className="pointer-events-none absolute -left-3 -top-3 h-6 w-6 rounded-full border-2 border-accent-orange bg-[rgba(217,138,43,0.18)]" />
          <span className="pointer-events-none absolute -left-1 -top-1 h-2 w-2 rounded-full bg-accent-orange" />
          <button
            type="button"
            aria-label={`${node.name}：尚未探明`}
            title="尚未探明"
            onPointerEnter={() => setHover(node.id)}
            onPointerLeave={() => setHover(null)}
            className="focus-ring pointer-events-auto absolute bottom-3 -left-7 grid h-14 w-14 place-items-center border border-white/35 bg-[rgba(10,12,15,0.88)] transition-colors hover:border-white"
          >
            <span className="font-serif text-2xl leading-none text-ink-2">?</span>
          </button>
        </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="absolute" style={{ left: node.x, top: node.y }}>
      <div className="marker-scale relative">
      <motion.div
        initial={{ opacity: 0, scale: 0.55, y: 10 }}
        animate={{ opacity: dimmed ? 0.3 : 1, scale: 1, y: 0 }}
        transition={enter}
      >
        {/* 锚点：橙色同心圆环 */}
        <span className="pointer-events-none absolute -left-3 -top-3 h-6 w-6 rounded-full border-2 border-accent-orange bg-[rgba(217,138,43,0.18)]" />
        <span className="pointer-events-none absolute -left-1 -top-1 h-2 w-2 rounded-full bg-accent-orange" />

        <button
          type="button"
          aria-pressed={selected}
          aria-label={`${node.name}${node.ex ? '（含 EX 内容）' : ''}`}
          onClick={onClick}
          onPointerEnter={() => setHover(node.id)}
          onPointerLeave={() => setHover(null)}
          className={`focus-ring group pointer-events-auto absolute bottom-3 flex items-end text-left ${
            focused ? '-left-[75px]' : '-left-[84px]'
          }`}
        >
          {focused ? (
            <PreviewCard node={node} />
          ) : (
            <SmallCard
              node={node}
              showLabel={variant === 'map' ? showLabels || hovered : selected || hovered}
              compact={variant !== 'map'}
              selected={selected}
              hovered={hovered}
            />
          )}
        </button>
      </motion.div>
      </div>
    </div>
  );
}

/** 未聚焦：64px 美术卡 + 右侧黑色标签气泡 */
function SmallCard({
  node,
  showLabel,
  compact,
  selected,
  hovered,
}: {
  node: LocationNode;
  showLabel: boolean;
  compact: boolean;
  selected: boolean;
  hovered: boolean;
}) {
  return (
    <>
      <motion.div
        layoutId={`art-${node.id}`}
        transition={T.slow}
        className={`relative h-16 w-16 border bg-bg-1 shadow-lg transition-colors duration-150 ${
          selected
            ? 'border-white ring-1 ring-white'
            : hovered
              ? 'border-white ring-2 ring-white/50'
              : 'border-white/80 group-hover:border-white'
        }`}
      >
        <div className="h-full w-full transition-transform duration-150 group-hover:scale-105">
          <ArtCard art={node.art} />
        </div>
      </motion.div>

      <HexBadge state={node.state} className="pointer-events-none absolute -bottom-2 -left-2 z-10" />

      {showLabel && (
        <motion.div
          initial={{ opacity: 0, x: -6 }}
          animate={{ opacity: 1, x: 0 }}
          transition={T.fast}
          className="relative mb-1 ml-1.5"
        >
          <div className="border border-white/15 bg-[rgba(8,10,13,0.94)] px-3 py-1.5 transition-transform duration-150 group-hover:-translate-y-0.5 [filter:drop-shadow(0_1px_0_rgba(255,255,255,0.16))]">
          {compact ? (
            <span className="whitespace-nowrap font-serif text-xs leading-none tracking-wider text-ink-1">
              {node.code}
            </span>
          ) : (
            <>
              <span className="whitespace-nowrap text-[15px] leading-none text-ink-1">{node.name}</span>
              {node.ex && (
                <span className="ml-2 font-serif text-[11px] tracking-wider text-ink-2">EX</span>
              )}
            </>
          )}
          <span className="label-tail absolute -bottom-[11px] left-3" />
          </div>
        </motion.div>
      )}
    </>
  );
}

/**
 * 聚焦：放大成预览卡，名称移入卡片底部。
 *
 * 外层 .focus-card 抵消标记的反向缩放（scale = 1 / --inv-scale），
 * 让预览卡在屏幕上保持恒定尺寸 —— 地图缩到 0.45 倍时它不会被放大成 280px 高。
 */
function PreviewCard({ node }: { node: LocationNode }) {
  return (
    <div className="focus-card">
      <motion.div
        layoutId={`art-${node.id}`}
        transition={T.slow}
        className="relative h-[190px] w-[150px] border-2 border-white bg-bg-1 shadow-2xl"
      >
        <ArtCard art={node.art} />
        <div className="absolute inset-x-0 bottom-0 bg-[rgba(8,10,13,0.92)] px-2 py-1.5 text-center">
          <span className="text-[15px] leading-none text-ink-1">{node.name}</span>
        </div>
      </motion.div>

      <HexBadge
        state={node.state}
        size={24}
        className="pointer-events-none absolute -bottom-2 left-3 z-10"
      />
      <motion.span
        initial={{ opacity: 0, y: -6, x: '-50%' }}
        animate={{ opacity: 1, y: 0, x: '-50%' }}
        transition={{ duration: 0.2, delay: 0.1, ease: EASE }}
        className="preview-tail pointer-events-none absolute -bottom-[15px] left-1/2"
      />
    </div>
  );
}
