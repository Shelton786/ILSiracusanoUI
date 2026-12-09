import { useMemo } from 'react';
import { WORLD_H, WORLD_W } from '@il-siracusano/ui';
import { chance, createRng, range } from '@il-siracusano/ui';

/**
 * 程序化城市底图。
 *
 * 整张地图由固定种子的伪随机数生成：海面、街区、屋顶、公园、主干道。
 * 所有同类图形合并成一条 <path>，整张图只有 8 个 SVG 节点，拖拽缩放时很轻。
 *
 * 底图是纯自绘的抽象城市，不对应任何真实地理数据。
 */

interface CityPaths {
  water: string;
  blocks: string;
  blocksAlt: string;
  roofs: string;
  parks: string;
  trees: string;
  roads: string;
  coast: string;
}

type Pt = [number, number];

const rectPath = (x: number, y: number, w: number, h: number): string =>
  `M${x.toFixed(1)} ${y.toFixed(1)}h${w.toFixed(1)}v${h.toFixed(1)}h${(-w).toFixed(1)}z`;

const circlePath = (cx: number, cy: number, r: number): string =>
  `M${(cx - r).toFixed(1)} ${cy.toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)} 0z`;

/** 射线法判断点是否在多边形内 */
function pointInPolygon(px: number, py: number, poly: Pt[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    const hit = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi;
    if (hit) inside = !inside;
  }
  return inside;
}

function buildCity(seed = 20211208): CityPaths {
  const rng = createRng(seed);

  // ---- 1. 海面：占据左上角，岸线带一点自然抖动 ----
  const shore: Pt[] = (
    [
      [1350, -520],
      [1180, -120],
      [920, 110],
      [640, 250],
      [450, 420],
      [370, 640],
      [410, 880],
      [340, 1120],
      [390, 1380],
      [310, 1680],
      [350, 2300],
    ] as Pt[]
  ).map(([x, y]) => [x + range(rng, -28, 28), y + range(rng, -28, 28)]);

  const seaPoly: Pt[] = [[-600, -520], ...shore, [-600, 2300]];
  const water = `M${seaPoly.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;
  const coast = `M${shore.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`;

  // ---- 2. 街区网格 ----
  const PITCH_X = 118;
  const PITCH_Y = 104;
  const GAP = 8;
  const MARGIN = 420;

  const blocks: string[] = [];
  const blocksAlt: string[] = [];
  const roofs: string[] = [];
  const parks: string[] = [];
  const trees: string[] = [];

  for (let gy = -MARGIN; gy < WORLD_H + MARGIN; gy += PITCH_Y) {
    for (let gx = -MARGIN; gx < WORLD_W + MARGIN; gx += PITCH_X) {
      const cx = gx + PITCH_X / 2;
      const cy = gy + PITCH_Y / 2;
      if (pointInPolygon(cx, cy, seaPoly)) continue;
      if (chance(rng, 0.035)) continue; // 留出空地

      const w = PITCH_X - GAP - range(rng, 0, 12);
      const h = PITCH_Y - GAP - range(rng, 0, 12);
      const x = gx + range(rng, 2, 6);
      const y = gy + range(rng, 2, 6);

      // 公园
      if (chance(rng, 0.09)) {
        parks.push(rectPath(x, y, w, h));
        const n = 3 + Math.floor(rng() * 4);
        for (let i = 0; i < n; i++) {
          trees.push(
            circlePath(
              x + range(rng, 12, Math.max(13, w - 12)),
              y + range(rng, 12, Math.max(13, h - 12)),
              range(rng, 6, 13),
            ),
          );
        }
        continue;
      }

      // 切成 1~4 个小街区
      const cutX = chance(rng, 0.45) ? range(rng, 0.35, 0.65) : null;
      const cutY = chance(rng, 0.35) ? range(rng, 0.35, 0.65) : null;
      const xs: [number, number][] = cutX
        ? [
            [x, w * cutX - 3],
            [x + w * cutX + 3, w * (1 - cutX) - 3],
          ]
        : [[x, w]];
      const ys: [number, number][] = cutY
        ? [
            [y, h * cutY - 3],
            [y + h * cutY + 3, h * (1 - cutY) - 3],
          ]
        : [[y, h]];

      for (const [bx, bw] of xs) {
        for (const [by, bh] of ys) {
          if (bw < 8 || bh < 8) continue;
          (chance(rng, 0.5) ? blocks : blocksAlt).push(rectPath(bx, by, bw, bh));

          // 屋顶：给街区加一层细节，形成蓝图感
          if (chance(rng, 0.62)) {
            const inset = range(rng, 5, 10);
            const rw = bw - inset * 2 - range(rng, 0, bw * 0.3);
            const rh = bh - inset * 2 - range(rng, 0, bh * 0.3);
            if (rw > 6 && rh > 6) {
              roofs.push(rectPath(bx + inset, by + inset, rw, rh));
            }
          }
        }
      }
    }
  }

  // ---- 3. 主干道：直接切穿街区 ----
  const roads = [
    `M-600 760L${WORLD_W + 600} 610`,
    `M-600 1290L${WORLD_W + 600} 1440`,
    `M920 -600L760 ${WORLD_H + 600}`,
    `M1880 -600L2070 ${WORLD_H + 600}`,
  ].join('');

  return {
    water,
    blocks: blocks.join(''),
    blocksAlt: blocksAlt.join(''),
    roofs: roofs.join(''),
    parks: parks.join(''),
    trees: trees.join(''),
    roads,
    coast,
  };
}

export function CityBaseMap() {
  const city = useMemo(() => buildCity(), []);

  return (
    <svg
      width={WORLD_W}
      height={WORLD_H}
      viewBox={`0 0 ${WORLD_W} ${WORLD_H}`}
      className="block select-none"
      aria-hidden="true"
    >
      {/* 底层即"道路"色，街区之间的缝隙就是街道 */}
      <rect width={WORLD_W} height={WORLD_H} fill="var(--map-road)" />

      {/* 整座城市略微倾斜，避免正交网格的呆板感 */}
      <g transform={`rotate(-7 ${WORLD_W / 2} ${WORLD_H / 2})`}>
        <path d={city.water} fill="var(--map-water)" />
        <path d={city.blocks} fill="var(--map-block)" />
        <path d={city.blocksAlt} fill="var(--map-block-2)" />
        <path d={city.roofs} fill="var(--map-roof)" opacity={0.5} />
        <path d={city.parks} fill="var(--map-park)" />
        <path d={city.trees} fill="#3a5b4c" />
        <path d={city.roads} stroke="var(--map-road)" strokeWidth={26} fill="none" />
        <path
          d={city.roads}
          stroke="rgba(255,255,255,0.07)"
          strokeWidth={1.2}
          strokeDasharray="10 12"
          fill="none"
        />
        <path
          d={city.coast}
          stroke="var(--map-outline)"
          strokeWidth={2.2}
          fill="none"
          opacity={0.7}
        />
      </g>
    </svg>
  );
}
