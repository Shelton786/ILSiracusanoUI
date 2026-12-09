/**
 * 坐标投影：GCJ-02 经纬度 ⇄ 世界像素坐标。
 *
 * 现在的底图是程序化绘制的虚构城市，没有真实地理；
 * 这里用「等距圆柱近似」把经纬度线性映射到世界像素，
 * 目的是让数据文件只存经纬度 —— 将来把底图换成高德时，
 * 数据不用改，只需把投影换成高德 SDK 的 lngLatToContainer。
 *
 * 用法：
 *   const project = createProjector({ worldSize: { w: 2600, h: 1700 }, anchor: { lng, lat } });
 *   project.toWorld(geo)  // → { x, y }
 *   project.toGeo({ x, y })  // → { lng, lat }
 *
 * 接高德后不需要这个文件：改用 SDK 的 lngLatToContainer / containerToLngLat，
 * 只要仍然满足 Projector 这个签名，视图层就不用改。
 */
import type { GeoPoint, Projector, WorldPoint } from '../types';

/** 1 世界像素对应多少米 */
const DEFAULT_METERS_PER_PX = 3.2;

const M_PER_DEG_LAT = 110_540;

export interface ProjectorOptions {
  /** 世界尺寸（像素） */
  worldSize: { w: number; h: number };
  /** 世界中心对应的经纬度 */
  anchor: GeoPoint;
  /** 1 世界像素对应多少米。默认 3.2（2600px ≈ 8.3km） */
  metersPerPx?: number;
}

export interface Projection {
  /** 经纬度 → 世界像素 */
  toWorld: Projector;
  /** 世界像素 → 经纬度 */
  toGeo: (p: WorldPoint) => GeoPoint;
}

/**
 * 建一个投影器。
 *
 * 注意：anchor 只是演示用的虚构锚点，不代表真实地理；
 * 接高德后由数据库里的真实坐标接管。
 */
export function createProjector({
  worldSize,
  anchor,
  metersPerPx = DEFAULT_METERS_PER_PX,
}: ProjectorOptions): Projection {
  const mPerDegLng = 111_320 * Math.cos((anchor.lat * Math.PI) / 180);

  return {
    toWorld: (p: GeoPoint): WorldPoint => ({
      x: worldSize.w / 2 + ((p.lng - anchor.lng) * mPerDegLng) / metersPerPx,
      y: worldSize.h / 2 - ((p.lat - anchor.lat) * M_PER_DEG_LAT) / metersPerPx,
    }),
    toGeo: (p: WorldPoint): GeoPoint => ({
      lng: anchor.lng + ((p.x - worldSize.w / 2) * metersPerPx) / mPerDegLng,
      lat: anchor.lat - ((p.y - worldSize.h / 2) * metersPerPx) / M_PER_DEG_LAT,
    }),
  };
}

/** 保留 6 位小数，避免数据文件里出现长尾小数 */
export function roundGeo(p: GeoPoint): GeoPoint {
  return { lng: Number(p.lng.toFixed(6)), lat: Number(p.lat.toFixed(6)) };
}
