/** 世界（地图）尺寸。所有地点坐标都基于这个尺寸。 */
export const WORLD_W = 2600;
export const WORLD_H = 1700;

/** 缩放范围 */
export const SCALE_MIN = 0.45;
export const SCALE_MAX = 2.4;

/**
 * 标记的反向缩放指数。
 * 1 = 完全抵消地图缩放，标记在屏幕上尺寸恒定（录屏里不同缩放下标记大小一致）。
 */
export const MARKER_INV_EXP = 1;

/**
 * 细节阈值：地图缩放低于它时，标记退化为「正方形卡片 + 向下尖角」，
 * 隐藏标签文字与状态六边形 —— 缩小后标签互相遮挡，反而看不清地点。
 * 阈值由 MapCanvas 在 apply() 里比较后写到世界层的 data-detail 上，不触发 React 重渲染。
 */
export const DETAIL_SCALE = 0.8;

/** 初始视角：略微放大，落在新城区大街一带（对齐录屏开场） */
export const INITIAL_VIEW = { x: 1250, y: 830, scale: 0.92 };

/**
 * 概览时希望一屏能看到的世界范围（像素）。
 * 初始缩放按"视口 / 这个范围"取较小值，所以宽屏、竖屏、横屏矮屏都能看到差不多的内容量。
 */
export const FIT_BOX = { w: 1560, h: 980 };

/** 按视口尺寸算概览缩放 */
export function fitScale(viewportW: number, viewportH: number): number {
  const byW = viewportW / FIT_BOX.w;
  const byH = viewportH / FIT_BOX.h;
  return Math.min(Math.max(Math.min(byW, byH), SCALE_MIN), 1.15);
}
