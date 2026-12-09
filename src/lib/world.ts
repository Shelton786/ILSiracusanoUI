/** 世界（地图）尺寸。所有地点坐标都基于这个尺寸。 */
export const WORLD_W = 2600;
export const WORLD_H = 1700;

/** 缩放范围 */
export const SCALE_MIN = 0.45;
export const SCALE_MAX = 2.4;

/**
 * 标记的反向缩放指数。
 * 0 = 标记完全跟随地图缩放；1 = 标记始终保持原尺寸。
 * 取 0.5 是折中：既保留"缩小时标记变小"的地图感，又不会小到看不清。
 */
export const MARKER_INV_EXP = 0.5;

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
