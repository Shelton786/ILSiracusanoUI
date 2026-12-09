/**
 * 地图适配层 —— 视图层只认这个接口，不认具体底图。
 *
 * 接口定义在 src/types.ts（与其它公开类型放在一起），这里只做重导出，
 * 让「地图适配层」这个概念仍然有自己的入口文件。
 *
 * 现在唯一的实现是 MapCanvas 内部的 CanvasMapAdapter（自绘底图 + 自写 pan/zoom）。
 * 将来接高德时新增 AMapAdapter 实现同一接口，视图层组件不用改。
 *
 * 对接高德时的对应关系（已核对官方文档）：
 *   flyTo      → map.setZoomAndCenter(zoom, [lng, lat], animate) 或 panTo + setZoom
 *   reset      → map.setZoomAndCenter(DEFAULT_ZOOM, DEFAULT_CENTER)
 *   zoomBy     → map.setZoom(map.getZoom() + delta)
 *   wasDragged → 监听 map 'dragging' / 'dragend' 事件自行置位
 *   setInsets  → map.setFitView(overlays, animate, padding) 的 padding
 */
export type { FlyOptions, Insets, MapAdapter } from '../../types';

import type { MapAdapter } from '../../types';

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
    throw new Error('高德适配器尚未实现：当前使用 MapCanvas 内置的自绘底图适配器');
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
