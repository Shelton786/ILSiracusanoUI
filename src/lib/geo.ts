/**
 * 坐标投影：GCJ-02 经纬度 ⇄ 世界像素坐标。
 *
 * 现在的底图是程序化绘制的虚构城市，没有真实地理；
 * 这里用「等距圆柱近似」把经纬度线性映射到世界像素，
 * 目的是让数据文件只存经纬度 —— 将来把底图换成高德时，
 * 数据不用改，只需把这里的投影换成高德 SDK 的 lngLatToContainer。
 *
 * 注意：GEO_ANCHOR 只是演示用的虚构锚点（取叙拉古原型锡拉库萨附近），
 * 不代表真实地理；接高德后由数据库里的真实坐标接管。
 */
import type { GeoPoint } from '../types';
import { WORLD_H, WORLD_W } from './world';

/** 世界中心对应的经纬度 */
export const GEO_ANCHOR: GeoPoint = { lng: 15.2936, lat: 37.0755 };

/** 1 世界像素对应多少米（2600px ≈ 8.3km） */
export const METERS_PER_PX = 3.2;

const M_PER_DEG_LAT = 110_540;
const M_PER_DEG_LNG = 111_320 * Math.cos((GEO_ANCHOR.lat * Math.PI) / 180);

/** 经纬度 → 世界像素 */
export function geoToWorld(p: GeoPoint): { x: number; y: number } {
  return {
    x: WORLD_W / 2 + ((p.lng - GEO_ANCHOR.lng) * M_PER_DEG_LNG) / METERS_PER_PX,
    y: WORLD_H / 2 - ((p.lat - GEO_ANCHOR.lat) * M_PER_DEG_LAT) / METERS_PER_PX,
  };
}

/** 世界像素 → 经纬度 */
export function worldToGeo(x: number, y: number): GeoPoint {
  return {
    lng: GEO_ANCHOR.lng + ((x - WORLD_W / 2) * METERS_PER_PX) / M_PER_DEG_LNG,
    lat: GEO_ANCHOR.lat - ((y - WORLD_H / 2) * METERS_PER_PX) / M_PER_DEG_LAT,
  };
}

/** 保留 6 位小数，避免数据文件里出现长尾小数 */
export function roundGeo(p: GeoPoint): GeoPoint {
  return { lng: Number(p.lng.toFixed(6)), lat: Number(p.lat.toFixed(6)) };
}
