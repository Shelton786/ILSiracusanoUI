/**
 * 缓动、补间与动效规格 —— 全片动效的唯一出处。
 *
 * 节奏取自录屏实测：面板滑入 0.18s、列表项错峰 0.03s、标记入场 0.2s、
 * 地图飞行 0.42s；缓动一律偏 ease-out（先快后慢），没有回弹。
 *
 * 组件里不要写裸的 { duration: 0.15, ease: EASE }，统一用这里的 T / slide / stagger，
 * 这样调节奏只改这一个文件。
 */
import { useEffect, useRef, useState } from 'react';
import type { SlideFrom } from './viewport';

/** 全片统一的缓动：偏 ease-out（对齐录屏 150–250ms 的节奏） */
export const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
/** 退场用：加速离开，避免和入场抢时间 */
export const EASE_IN: [number, number, number, number] = [0.4, 0, 1, 1];

/** 过渡时长档位 */
export const T = {
  /** 按下回弹、图标变色 */
  micro: { duration: 0.1, ease: EASE },
  /** hover 上移、描边变色 */
  fast: { duration: 0.14, ease: EASE },
  /** 面板滑入、浮层淡入 */
  base: { duration: 0.18, ease: EASE },
  /** 标记入场、卡片形变 */
  slow: { duration: 0.24, ease: EASE },
  /** 退场 */
  exit: { duration: 0.14, ease: EASE_IN },
} as const;

/** 地图视角动画时长（毫秒，自写 rAF 补间用） */
export const MAP_MS = {
  /** 飞向某个地点 */
  fly: 420,
  /** 缩放按钮 */
  zoom: 200,
  /** 方向键平移 */
  pan: 180,
} as const;

export const easeOutCubic = (t: number): number => 1 - Math.pow(1 - t, 3);

export const clamp = (v: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, v));

/** 线性插值 */
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** 系统是否要求减弱动效（地图补间是自写 rAF，不受 MotionConfig 管，要自己判断） */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/* ---------------- 面板滑入 ---------------- */

const AXIS: Record<SlideFrom, 'x' | 'y'> = {
  left: 'x',
  right: 'x',
  top: 'y',
  bottom: 'y',
};

/**
 * 面板滑入的 initial / animate / exit 三件套。
 * from 决定从哪一侧进来（由布局档位给出，见 lib/viewport.ts 的 slideSides）。
 */
export function slide(from: SlideFrom, dist = 36) {
  const axis = AXIS[from];
  const sign = from === 'left' || from === 'top' ? -1 : 1;
  const offset = axis === 'x' ? { x: sign * dist } : { y: sign * dist };
  return {
    initial: { opacity: 0, ...offset },
    animate: { opacity: 1, x: 0, y: 0 },
    exit: { opacity: 0, ...offset, transition: T.exit },
    transition: T.base,
  };
}

/** 列表项错峰：第 i 项的过渡（首项延后 base，之后每项 + step） */
export function stagger(i: number, base = 0.05, step = 0.03) {
  return { duration: T.fast.duration, delay: base + i * step, ease: EASE };
}

/* ---------------- 补间 ---------------- */

export interface Tween {
  /** 停止当前补间 */
  cancel: () => void;
}

/**
 * 用 requestAnimationFrame 做一次补间。
 * onUpdate 每帧回调，onDone 在结束或被取消时调用一次。
 * 系统要求减弱动效时直接跳到终点，不做动画。
 */
export function tween(
  duration: number,
  onUpdate: (t: number) => void,
  onDone?: () => void,
  ease: (t: number) => number = easeOutCubic,
): Tween {
  if (prefersReducedMotion()) {
    onUpdate(1);
    onDone?.();
    return { cancel: () => {} };
  }

  let raf = 0;
  let cancelled = false;
  const start = performance.now();

  const step = (now: number) => {
    if (cancelled) return;
    const raw = clamp((now - start) / duration, 0, 1);
    onUpdate(ease(raw));
    if (raw < 1) {
      raf = requestAnimationFrame(step);
    } else {
      onDone?.();
    }
  };

  raf = requestAnimationFrame(step);

  return {
    cancel: () => {
      if (cancelled) return;
      cancelled = true;
      cancelAnimationFrame(raf);
      onDone?.();
    },
  };
}

/**
 * 数字滚动：理智这类会跳变的数值用它，变化时有 0.4s 左右的计数过程。
 * 中途目标再变，会从当前显示值接着滚，不会跳。
 */
export function useAnimatedNumber(target: number, duration = 380): number {
  const [display, setDisplay] = useState(target);
  const current = useRef(target);

  useEffect(() => {
    const from = current.current;
    if (from === target) return;
    const tw = tween(duration, (t) => {
      const v = Math.round(from + (target - from) * t);
      current.current = v;
      setDisplay(v);
    });
    return () => tw.cancel();
  }, [target, duration]);

  return display;
}
