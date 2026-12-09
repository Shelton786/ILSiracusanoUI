import { useSyncExternalStore } from 'react';
import type { Layout, LayoutMode, SlideFrom } from '../types';

/**
 * 布局档位判定。
 *
 * 组件里不写 Tailwind 的 max-lg: 断点，而是由使用方根元素的 data-layout 决定
 * （见本包样式的「面板骨架」一节），这样三档布局的规则集中在一处。
 *
 *   desktop    宽 ≥ 1024      左右侧栏，地图居中到剩余区域
 *   stack      宽 < 1024 且高 ≥ 560   列表在顶部、详情在底部，地图只剩中间一条
 *   landscape  宽 < 1024 且高 < 560   横屏手机：回到侧栏，但收窄
 *
 * 类型定义在 ../types.ts，这里只做重导出。
 */
export type { Layout, LayoutMode, SlideFrom };

const QUERIES = {
  wide: '(min-width: 1024px)',
  short: '(max-height: 559px)',
  coarse: '(pointer: coarse)',
  ultraWide: '(min-width: 1800px)',
} as const;

const DEFAULT: Layout = { mode: 'desktop', coarse: false, wide: false };

function compute(): Layout {
  if (typeof window === 'undefined' || !window.matchMedia) return DEFAULT;
  const wide = window.matchMedia(QUERIES.wide).matches;
  const short = window.matchMedia(QUERIES.short).matches;
  return {
    mode: wide ? 'desktop' : short ? 'landscape' : 'stack',
    coarse: window.matchMedia(QUERIES.coarse).matches,
    wide: window.matchMedia(QUERIES.ultraWide).matches,
  };
}

/**
 * useSyncExternalStore 要求 getSnapshot 返回稳定引用，
 * 所以缓存一份，只在媒体查询变化时重建。
 */
let cached: Layout = compute();
const listeners = new Set<() => void>();
let watching = false;

function onChange() {
  const next = compute();
  if (
    next.mode === cached.mode &&
    next.coarse === cached.coarse &&
    next.wide === cached.wide
  ) {
    return;
  }
  cached = next;
  listeners.forEach((fn) => fn());
}

function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  if (!watching) {
    watching = true;
    Object.values(QUERIES).forEach((q) =>
      window.matchMedia(q).addEventListener('change', onChange),
    );
  }
  return () => {
    listeners.delete(fn);
    if (listeners.size === 0) {
      watching = false;
      Object.values(QUERIES).forEach((q) =>
        window.matchMedia(q).removeEventListener('change', onChange),
      );
    }
  };
}

/** 当前布局档位（响应式，断点变化时自动重渲染） */
export function useLayout(): Layout {
  return useSyncExternalStore(subscribe, () => cached, () => DEFAULT);
}

/** 按布局给出「列表 / 详情」两类面板的滑入方向 */
export function slideSides(layout: Layout): { list: SlideFrom; detail: SlideFrom } {
  if (layout.mode === 'stack') return { list: 'top', detail: 'bottom' };
  return { list: 'left', detail: 'right' };
}
