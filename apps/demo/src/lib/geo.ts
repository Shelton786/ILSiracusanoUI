/**
 * 演示工程的坐标投影。
 *
 * 底图是程序化绘制的虚构城市，没有真实地理；
 * 用「等距圆柱近似」把经纬度线性映射到世界像素，
 * 目的是让数据文件只存经纬度 —— 将来把底图换成高德时，
 * 数据不用改，只需把投影换成高德 SDK 的 lngLatToContainer。
 *
 * 具体的投影算法在 UI 包里（createProjector），这里只给出演示用的参数。
 *
 * 注意：GEO_ANCHOR 只是演示用的虚构锚点（取叙拉古原型锡拉库萨附近），
 * 不代表真实地理；接高德后由数据库里的真实坐标接管。
 */
import { createProjector, WORLD_H, WORLD_W } from '@il-siracusano/ui';
import type { GeoPoint } from '../types';

/** 世界中心对应的经纬度 */
export const GEO_ANCHOR: GeoPoint = { lng: 15.2936, lat: 37.0755 };

/** 1 世界像素对应多少米（2600px ≈ 8.3km） */
export const METERS_PER_PX = 3.2;

const projection = createProjector({
  worldSize: { w: WORLD_W, h: WORLD_H },
  anchor: GEO_ANCHOR,
  metersPerPx: METERS_PER_PX,
});

/** 经纬度 → 世界像素 */
export const geoToWorld = projection.toWorld;

/** 世界像素 → 经纬度 */
export const worldToGeo = projection.toGeo;

/** 传给 <MapCanvas projector={...}> 用 */
export const projector = projection.toWorld;

export { roundGeo } from '@il-siracusano/ui';
