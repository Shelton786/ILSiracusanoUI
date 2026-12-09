/**
 * 地图适配层 —— 视图层只认这个接口，不认具体底图。
 *
 * 现在唯一的实现是 CanvasMapAdapter（自绘底图 + 自写 pan/zoom）。
 * 将来接高德时新增 AMapAdapter 实现同一接口，视图层组件不用改。
 *
 * 对接高德时的对应关系（已核对官方文档）：
 *   flyTo      → map.setZoomAndCenter(zoom, [lng, lat], animate) 或 panTo + setZoom
 *   reset      → map.setZoomAndCenter(DEFAULT_ZOOM, DEFAULT_CENTER)
 *   zoomBy     → map.setZoom(map.getZoom() + delta)
 *   wasDragged → 监听 map 'dragging' / 'dragend' 事件自行置位
 *   setInsets  → map.setFitView(overlays, animate, padding) 的 padding
 */
import type { GeoPoint } from '../../types';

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
  /** 刚刚这次指针操作是否发生了拖拽（区分"拖地图"和"点标记"） */
  wasDragged(): boolean;
  /** 设置面板占位（左右侧栏展开时调用） */
  setInsets(insets: Partial<Insets>): void;
}

/**
 * 高德适配器占位。
 *
 * 目前不实现：按要求先不接入高德与线上站点，只把接口留好。
 * 接入时的步骤：
 *   1. 动态注入 SDK，并设置 window._AMapSecurityConfig = { serviceHost: '<origin>/_AMapService' }
 *      （安全密钥由服务端代理附加，不下发浏览器）
 *   2. new AMap.Map(el, { mapStyle: 'amap://styles/dark', viewMode: '2D' })
 *      —— 高德 logo 与版权信息必须保留，不遮挡
 *   3. 用 AMap.Marker({ content, anchor, zIndex }) 承载标记组件
 *   4. 把下面的方法逐个接到 map 实例上
 */
export function createAMapAdapter(): MapAdapter {
  const notReady = (): never => {
    throw new Error('高德适配器尚未实现：当前使用 CanvasMapAdapter（自绘底图）');
  };
  return {
    kind: 'amap',
    flyTo: notReady,
    reset: notReady,
    zoomBy: notReady,
    wasDragged: () => false,
    setInsets: () => notReady(),
  };
}
