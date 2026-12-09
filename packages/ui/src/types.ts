/**
 * packages/ui 的公开类型。
 *
 * 这一层只描述「界面长什么样、能做什么」，不描述「数据是什么题材」。
 * 所以这里没有 Stage / Operator / Chapter —— 那些属于使用方的数据模型。
 *
 * 坐标约定：使用方的数据只存经纬度（geo），世界像素坐标（x / y）由投影函数算出来。
 * 投影函数由使用方提供（自绘底图用等距圆柱近似，接高德后换成 SDK 的 lngLatToContainer）。
 */
import type { ReactNode } from 'react';

/** 经纬度。默认按 GCJ-02 理解；接高德时与高德坐标系一致 */
export interface GeoPoint {
  lng: number;
  lat: number;
}

/** 世界像素坐标 */
export interface WorldPoint {
  x: number;
  y: number;
}

/** 经纬度 → 世界像素 */
export type Projector = (p: GeoPoint) => WorldPoint;

/**
 * 标记的状态：只影响状态标的配色。
 *
 * 语义由使用方决定，本包只提供三档配色：
 *   done   亮蓝 —— 已完成 / 进行中
 *   open   浅灰白 —— 可进入 / 即将开始
 *   locked 中灰 —— 未解锁 / 已结束
 *
 * 需要更多档位时用 `stateColors` 覆盖配色表。
 */
export type MarkerState = 'done' | 'open' | 'locked';

/**
 * 地图上的一个标记。
 *
 * 这是本包对外的最小数据契约：只要能给出这四项，就能渲染出一个标记。
 * 题材相关的字段（关卡编号、主办方、门票……）由使用方自己持有，
 * 通过 `renderArt` 之类的插槽传进来。
 */
export interface MarkerItem {
  id: string;
  /** 标记名称，显示在标签与聚焦卡上 */
  name: string;
  /** 世界像素坐标（由 projector 算出） */
  x: number;
  y: number;
  /** 地理坐标，用于 flyTo */
  geo: GeoPoint;
  /** 状态标配色档位 */
  state: MarkerState;
  /**
   * 卡片内容。传 ReactNode 而不是图片地址，是为了让使用方自由决定画什么：
   * 演示工程传自绘 SVG，网页项目传海报缩略图。
   */
  renderArt: () => ReactNode;
  /** 标签后缀，如 EX。显示在名称右侧 */
  tag?: string;
  /** 紧凑形态下显示成问号卡（表示「尚未探明」） */
  unknown?: boolean;
}

/**
 * 标记的形态。
 *
 *   labeled  卡片 + 标签 + 状态标（缩到 detailScale 以下时由 CSS 自动退化为 compact）
 *   compact  只有正方形卡片 + 向下尖角
 *
 * 聚焦态（marker--focus）不是独立形态，而是 labeled + selected 的叠加。
 */
export type MarkerVariant = 'labeled' | 'compact';

/** 路线：两个标记 id 之间的连线 */
export interface RouteItem {
  from: string;
  to: string;
}

/* ---------------- 地图适配层 ---------------- */

export interface FlyOptions {
  /** 目标缩放（canvas 实现为 scale；高德实现为 zoom 级别） */
  scale?: number;
  /** 目标缩放下限：聚焦地点时保证卡片足够大 */
  minScale?: number;
  /** 目标点相对「可用区域中心」的像素偏移（聚焦时把卡片让出来） */
  offsetX?: number;
  offsetY?: number;
}

/** 视口被面板占掉的边距：让地图把内容居中到剩余区域 */
export interface Insets {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export interface MapAdapter {
  readonly kind: 'canvas' | 'amap';
  /** 把某个经纬度平滑移到可用区域中心 */
  flyTo(target: GeoPoint, options?: FlyOptions): void;
  /** 回到初始视角 */
  reset(): void;
  /** 以可用区域中心为基准缩放 */
  zoomBy(factor: number): void;
  /** 刚刚这次指针操作是否发生了拖拽（区分「拖地图」和「点标记」） */
  wasDragged(): boolean;
  /** 设置面板占位（左右侧栏展开时调用） */
  setInsets(insets: Partial<Insets>): void;
}

/* ---------------- 布局 ---------------- */

/**
 * 布局档位。
 *
 * 组件里不写 Tailwind 的断点，而是由使用方根元素的 data-layout 决定
 * （见本包样式的「面板骨架」一节），这样布局规则集中在一处。
 *
 *   desktop    宽 ≥ 1024      左右侧栏，地图居中到剩余区域
 *   stack      宽 < 1024 且高 ≥ 560   列表在顶部、详情在底部
 *   landscape  宽 < 1024 且高 < 560   横屏手机：回到侧栏，但收窄
 */
export type LayoutMode = 'desktop' | 'stack' | 'landscape';

export interface Layout {
  mode: LayoutMode;
  /** 触屏（pointer: coarse）：点击区要放大，hover 位移要关掉 */
  coarse: boolean;
  /** 超宽屏（≥ 1800）：面板可以加宽 */
  wide: boolean;
}

/** 面板从哪一侧滑入 */
export type SlideFrom = 'left' | 'right' | 'top' | 'bottom';
