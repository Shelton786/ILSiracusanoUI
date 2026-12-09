/**
 * 可复现的伪随机数（mulberry32）。
 * 地图底图完全由代码生成，用固定种子保证每次渲染出来的城市一模一样。
 */
export function createRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** [min, max) 区间的随机数 */
export function range(rng: () => number, min: number, max: number): number {
  return min + rng() * (max - min);
}

/** 按概率返回 true */
export function chance(rng: () => number, p: number): boolean {
  return rng() < p;
}

/** 从数组里随机取一项 */
export function pick<T>(rng: () => number, list: readonly T[]): T {
  return list[Math.floor(rng() * list.length)];
}
