import { useSyncExternalStore } from 'react';

/**
 * 布局档位。
 *
 * 组件里不写 Tailwind 的 max-lg: 断点，而是由根元素的 data-layout 决定
 * （见 styles/index.css 的「面板骨架」一节），这样三档布局的规则集中在一处。
 *
 *   desktop    宽 ≥ 1024      左右侧栏，地图居中到剩余区域
 *   stack      宽 < 1024 且高 ≥ 560   列表在顶部、详情在底部，地图只剩中间一条
 *   landscape  宽 < 1024 且高 < 560   横屏手机：回到侧栏，但收窄
 */
export type LayoutMode = 'desktop' | 'stack' | 'landscape';

export interface Layout {
  mode: LayoutMode;
  /** 触屏（pointer: coarse）：点击区要放大，hover 位移要关掉 */
  coarse: boolean;
  /** 超宽屏（≥ 1800）：面板可以加宽 */
  wide: boolean;
}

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

/**
 * 面板从哪一侧滑入。
 * 桌面端左右侧栏从左右进；堆叠布局里面板在上下，就从上/下进。
 */
export type SlideFrom = 'left' | 'right' | 'top' | 'bottom';

/** 按布局给出「列表 / 详情」两类面板的滑入方向 */
export function slideSides(layout: Layout): { list: SlideFrom; detail: SlideFrom } {
  if (layout.mode === 'stack') return { list: 'top', detail: 'bottom' };
  return { list: 'left', detail: 'right' };
}
