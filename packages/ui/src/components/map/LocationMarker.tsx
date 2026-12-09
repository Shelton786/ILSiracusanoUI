import { motion } from 'framer-motion';
import type { MouseEvent } from 'react';
import { useMapApi } from './MapCanvas';
import { stagger } from '../../lib/anim';
import { HexBadge } from '../ui/HexBadge';
import type { MarkerItem, MarkerState, MarkerVariant } from '../../types';

/**
 * 地图上的一个标记。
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
 *   labeled  卡片 + 标签 + 状态标（地图缩到 detailScale 以下时由 CSS 退化为 compact）
 *   compact  只有正方形卡片 + 向下尖角
 *   聚焦     labeled + selected：卡片放大成预览卡（正方形），名称移入卡片底部
 *   问号     compact + unknown：尚未探明
 *
 * 本组件不读任何全局状态 —— 选中、悬停、变暗都由使用方通过 props 传进来。
 */
export interface LocationMarkerProps {
  item: MarkerItem;
  /** 在列表中的序号，用于错峰入场 */
  index: number;
  variant: MarkerVariant;
  selected?: boolean;
  /** 来自外部列表的悬停（列表 → 地图联动） */
  hovered?: boolean;
  /** 变暗（被筛选条件排除时） */
  dimmed?: boolean;
  onSelect?: (item: MarkerItem) => void;
  onHover?: (id: string | null) => void;
  /** 状态标配色表，默认用三档蓝 / 白 / 灰 */
  stateColors?: Record<MarkerState, [string, string]>;
}

export function LocationMarker({
  item,
  index,
  variant,
  selected = false,
  hovered = false,
  dimmed = false,
  onSelect,
  onHover,
  stateColors,
}: LocationMarkerProps) {
  const api = useMapApi();

  const focused = variant === 'labeled' && selected;
  const enter = stagger(index, 0.02, variant === 'labeled' ? 0.028 : 0.018);

  const onClick = (e: MouseEvent) => {
    e.stopPropagation();
    // 拖拽地图时松手在标记上，不算点击
    if (api.wasDragged()) return;
    onSelect?.(item);
    // 把锚点移到可用区域中心偏下，给上方的预览卡留出空间
    api.flyTo(item.geo, {
      minScale: variant === 'labeled' ? 0.95 : 0.8,
      offsetY: variant === 'labeled' ? 70 : 0,
    });
  };

  // 紧凑形态且未探明 → 问号标记
  if (variant === 'compact' && item.unknown) {
    return (
      <div className="marker marker--unknown" style={{ left: item.x, top: item.y }}>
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
                aria-label={`${item.name}：尚未探明`}
                title="尚未探明"
                onPointerEnter={() => onHover?.(item.id)}
                onPointerLeave={() => onHover?.(null)}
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
    variant === 'labeled' ? 'marker--labeled' : 'marker--compact',
    focused ? 'marker--focus' : '',
    selected && !focused ? 'marker--selected' : '',
    hovered ? 'marker--hover' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={cls} style={{ left: item.x, top: item.y }}>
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
              {item.name}
              {item.tag && <span className="marker__ex">{item.tag}</span>}
            </span>

            <button
              type="button"
              className="marker__card"
              aria-pressed={selected}
              aria-label={`${item.name}${item.tag ? `（含 ${item.tag} 内容）` : ''}`}
              onClick={onClick}
              onPointerEnter={() => onHover?.(item.id)}
              onPointerLeave={() => onHover?.(null)}
            >
              {item.renderArt()}
              <span className="marker__name">{item.name}</span>
            </button>

            <HexBadge state={item.state} className="marker__hex" stateColors={stateColors} />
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
