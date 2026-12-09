/**
 * 题材数据 → UI 包通用接口的适配层。
 *
 * UI 包（@il-siracusano/ui）不认识 LocationNode / Stage / Operator 这些题材类型，
 * 只认 MarkerItem / RouteItem。所以这里负责翻译：
 *   LocationNode  →  MarkerItem   （地点变成标记）
 *   Route         →  RouteItem    （路线字段名对齐）
 *   ViewMode      →  MarkerVariant（只有 map 模式用带标签的完整形态）
 *
 * 换题材时只需要改这个文件与 data/*.json，UI 包不用动。
 */
import type { MarkerItem, MarkerVariant, RouteItem } from '@il-siracusano/ui';
import { ArtCard } from '../components/ui/ArtCard';
import type { LocationNode, Route, ViewMode } from '../types';

/** 地点 → 标记 */
export function toMarkerItem(node: LocationNode): MarkerItem {
  return {
    id: node.id,
    name: node.name,
    x: node.x,
    y: node.y,
    geo: node.geo,
    state: node.state,
    // 卡片内容：演示工程用自绘 SVG；网页项目这里会换成海报缩略图
    renderArt: () => <ArtCard art={node.art} />,
    tag: node.ex ? 'EX' : undefined,
    unknown: node.unknown,
  };
}

/** 批量转换（保持数组引用稳定由调用方用 useMemo 保证） */
export function toMarkerItems(nodes: LocationNode[]): MarkerItem[] {
  return nodes.map(toMarkerItem);
}

/** 路线字段对齐 */
export function toRouteItems(routes: Route[]): RouteItem[] {
  return routes.map((r) => ({ from: r.from, to: r.to }));
}

/**
 * 视图模式 → 标记形态。
 * 只有地点层（map）用带标签的完整形态；关卡层 / 剧情层用紧凑形态。
 */
export function toMarkerVariant(mode: ViewMode): MarkerVariant {
  return mode === 'map' ? 'labeled' : 'compact';
}
