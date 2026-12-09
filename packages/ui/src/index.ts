/**
 * @il-siracusano/ui —— 叙拉古风格的地图探索界面组件。
 *
 * 这一层只提供与题材无关的界面能力：地图容器、标记、路线、按钮栈、
 * 图标与六边形徽章，以及配色 / 动效 / 布局的设计 token。
 * 题材数据（关卡、剧情、干员……）由使用方持有，通过 props 传进来。
 *
 * 用法：
 *   import { MapCanvas, MarkerLayer } from '@il-siracusano/ui';
 *   import '@il-siracusano/ui/tokens.css';
 *   import '@il-siracusano/ui/ui.css';
 */

/* ---------------- 类型 ---------------- */
export type {
  GeoPoint,
  WorldPoint,
  Projector,
  MarkerState,
  MarkerItem,
  MarkerVariant,
  RouteItem,
  FlyOptions,
  Insets,
  MapAdapter,
  LayoutMode,
  Layout,
  SlideFrom,
} from './types';

/* ---------------- 地图 ---------------- */
export { MapCanvas, useMapApi } from './components/map/MapCanvas';
export type { MapCanvasProps } from './components/map/MapCanvas';

export { MarkerLayer } from './components/map/MarkerLayer';
export type { MarkerLayerProps } from './components/map/MarkerLayer';

export { LocationMarker } from './components/map/LocationMarker';
export type { LocationMarkerProps } from './components/map/LocationMarker';

export { RouteLayer } from './components/map/RouteLayer';
export type { RouteLayerProps } from './components/map/RouteLayer';

export { MapControls } from './components/map/MapControls';
export type { MapControlsProps, MapControlItem } from './components/map/MapControls';

export { createAMapAdapter } from './lib/map/adapter';

/* ---------------- 基元 ---------------- */
export { HexBadge } from './components/ui/HexBadge';
export { HexStar } from './components/ui/HexStar';
export { IconButton } from './components/ui/IconButton';
export * from './components/ui/icons';

/* ---------------- 工具 ---------------- */
export {
  EASE,
  EASE_IN,
  T,
  MAP_MS,
  easeOutCubic,
  clamp,
  lerp,
  prefersReducedMotion,
  slide,
  stagger,
  tween,
  useAnimatedNumber,
} from './lib/anim';
export type { Tween } from './lib/anim';

export { useLayout, slideSides } from './lib/viewport';

export { createProjector, roundGeo } from './lib/geo';
export type { ProjectorOptions, Projection } from './lib/geo';

export { createRng, range, chance, pick } from './lib/rng';

export {
  WORLD_W,
  WORLD_H,
  SCALE_MIN,
  SCALE_MAX,
  MARKER_INV_EXP,
  DETAIL_SCALE,
  INITIAL_VIEW,
  FIT_BOX,
  fitScale,
} from './lib/world';
