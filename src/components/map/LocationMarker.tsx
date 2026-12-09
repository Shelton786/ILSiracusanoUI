import { motion } from 'framer-motion';
import type { MouseEvent } from 'react';
import { useMapApi } from './MapCanvas';
import { useAppStore } from '../../store/useAppStore';
import { stagger } from '../../lib/anim';
import { ArtCard } from '../ui/ArtCard';
import { HexBadge } from '../ui/HexBadge';
import type { LocationNode, ViewMode } from '../../types';

/**
 * 地图上的一个地点标记。
 *
 * 几何全部按录屏实测（以 1920 宽为基准，卡片边长 S ≈ 95px）：
 *
 *   锚点     橙色同心圆环，钉在地理坐标上，是整个标记的定位原点
 *   尖角     标签底边水平居中的向下三角，尖端正落在锚点上
 *   标签     深色仿对话框，水平居中于锚点；左边缘比卡片左边缘略靠外（约 0.08S），
 *            底边比卡片底边略低（约 0.06S）—— 卡片是「坐」在标签左端上的
 *   卡片     正方形美术卡，压在标签之上
 *   状态标   六边形，中心在卡片底边的中点
 *
 * 形态：
 *   marker--labeled  地点层：卡片 + 标签 + 状态标（地图缩到 DETAIL_SCALE 以下时由 CSS 退化为 compact）
 *   marker--compact  关卡层 / 剧情层已探明：只有正方形卡片 + 向下尖角
 *   marker--focus    地点层选中：卡片放大成预览卡（正方形），名称移入卡片底部
 *   问号             剧情层未探明
 *
 * hovered 来自左侧列表的悬停（列表 → 地图联动）。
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
      <div className="marker marker--unknown" style={{ left: node.x, top: node.y }}>
        <div className="marker__scale">
          <motion.div
            className="marker__body"
            initial={{ opacity: 0, scale: 0.6, y: 8 }}
            animate={{ opacity: dimmed ? 0.3 : 1, scale: 1, y: 0 }}
            transition={enter}
          >
            <span className="marker__anchor" />
            <div className="marker__label">
              <button
                type="button"
                className="marker__card marker__card--blank"
                aria-label={`${node.name}：尚未探明`}
                title="尚未探明"
                onPointerEnter={() => setHover(node.id)}
                onPointerLeave={() => setHover(null)}
              >
                <span className="marker__question">?</span>
              </button>
              <MarkerTail />
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  const cls = [
    'marker',
    variant === 'map' ? 'marker--labeled' : 'marker--compact',
    focused ? 'marker--focus' : '',
    selected && !focused ? 'marker--selected' : '',
    hovered ? 'marker--hover' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={cls} style={{ left: node.x, top: node.y }}>
      <div className="marker__scale">
        <motion.div
          className="marker__body"
          initial={{ opacity: 0, scale: 0.6, y: 8 }}
          animate={{ opacity: dimmed ? 0.3 : 1, scale: 1, y: 0 }}
          transition={enter}
        >
          <span className="marker__anchor" />

          {/* 标签同时是卡片 / 状态标 / 尖角的定位容器 */}
          <div className="marker__label">
            <span className="marker__label-slot" />
            <span className="marker__label-text">
              {node.name}
              {node.ex && <span className="marker__ex">EX</span>}
            </span>

            <button
              type="button"
              className="marker__card"
              aria-pressed={selected}
              aria-label={`${node.name}${node.ex ? '（含 EX 内容）' : ''}`}
              onClick={onClick}
              onPointerEnter={() => setHover(node.id)}
              onPointerLeave={() => setHover(null)}
            >
              <ArtCard art={node.art} />
              <span className="marker__name">{node.name}</span>
            </button>

            <HexBadge state={node.state} className="marker__hex" />
            <MarkerTail />
          </div>
        </motion.div>
      </div>
    </div>
  );
}

/**
 * 标签底边中点的向下尖角。
 *
 * 填充块比描边高一像素，盖掉标签底边那一段边框，
 * 只留左右两条斜边有描边 —— 这样看起来标签和尖角是一整条轮廓。
 * 描边用 non-scaling-stroke，宽度不随 SVG 拉伸变形。
 * 颜色由 CSS 控制：平时是深色填充 + 浅色描边，聚焦时整块变白（对齐录屏）。
 */
function MarkerTail() {
  return (
    <svg
      className="marker__tail"
      viewBox="0 0 26 38"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path className="marker__tail-fill" d="M1.4 -1.4 H24.6 L13 37.2 Z" />
      <path className="marker__tail-line" d="M0.7 -1.4 L13 37.6 L25.3 -1.4" />
    </svg>
  );
}
