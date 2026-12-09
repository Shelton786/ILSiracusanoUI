import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import {
  DETAIL_SCALE,
  INITIAL_VIEW,
  MARKER_INV_EXP,
  SCALE_MAX,
  SCALE_MIN,
  WORLD_H,
  WORLD_W,
  fitScale,
} from '../../lib/world';
import { MAP_MS, clamp, tween, type Tween } from '../../lib/anim';
import type { FlyOptions, Insets, MapAdapter, Projector } from '../../types';

/**
 * 地图容器：CanvasMapAdapter 的实现（自绘底图 + 自写 pan/zoom）。
 *
 * 视角（x, y, scale）存在 ref 里，直接改 DOM 的 transform，
 * 拖拽和滚轮缩放都不触发 React 重渲染，所以完全跟手。
 *
 * 对外只暴露 MapAdapter 接口 —— 视图层不认具体底图，
 * 将来换成高德时只需另写一个实现。
 *
 * world   = 放在世界里、会跟着拖拽缩放的内容（底图、路线、标记）
 * overlay = 固定在视口上的浮层（暗角、导航、面板、按钮栈）
 *
 * 世界尺寸、缩放范围、初始视角都有默认值（lib/world.ts），
 * 使用方可以通过 props 覆盖 —— 自绘底图与真实地图的取值不一样。
 */

interface View {
  x: number;
  y: number;
  scale: number;
}

const MapContext = createContext<MapAdapter | null>(null);

export function useMapApi(): MapAdapter {
  const ctx = useContext(MapContext);
  if (!ctx) throw new Error('useMapApi 必须在 <MapCanvas> 内部使用');
  return ctx;
}

interface DragState {
  id: number;
  startX: number;
  startY: number;
  originX: number;
  originY: number;
  prevX: number;
  prevY: number;
  lastTime: number;
  vx: number;
  vy: number;
  moved: boolean;
}

const NO_INSETS: Insets = { left: 0, right: 0, top: 0, bottom: 0 };

export interface MapCanvasProps {
  world: ReactNode;
  overlay?: ReactNode;
  /** 世界尺寸（像素）。默认 2600×1700 */
  worldSize?: { w: number; h: number };
  /** 缩放范围。默认 0.45–2.4 */
  scaleRange?: { min: number; max: number };
  /** 初始视角（世界坐标 + 缩放） */
  initialView?: { x: number; y: number; scale?: number };
  /** 概览时希望一屏看到的世界范围（像素），决定初始缩放 */
  fitBox?: { w: number; h: number };
  /** 细节阈值：低于它时标记退化为紧凑形态。默认 0.8 */
  detailScale?: number;
  /** 标记反向缩放指数。1 = 标记在屏幕上尺寸恒定 */
  markerInvExp?: number;
  /** 经纬度 → 世界像素。不传则用默认的等距圆柱近似（lib/geo.ts） */
  projector?: Projector;
  /** 无障碍标签 */
  label?: string;
}

export function MapCanvas({
  world,
  overlay,
  worldSize = { w: WORLD_W, h: WORLD_H },
  scaleRange = { min: SCALE_MIN, max: SCALE_MAX },
  initialView = INITIAL_VIEW,
  fitBox,
  detailScale = DETAIL_SCALE,
  markerInvExp = MARKER_INV_EXP,
  projector,
  label = '城市地图，可拖拽、滚轮缩放、方向键平移',
}: MapCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const view = useRef<View>({ x: 0, y: 0, scale: 1 });
  const size = useRef({ w: 0, h: 0 });
  const insets = useRef<Insets>(NO_INSETS);
  const drag = useRef<DragState | null>(null);
  /** 当前按下的所有指针（触屏双指缩放用） */
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  /** 双指缩放的基准 */
  const pinch = useRef<{ dist: number; scale: number; midX: number; midY: number } | null>(null);
  const dragged = useRef(false);
  const tweenRef = useRef<Tween | null>(null);
  const inertiaRef = useRef(0);

  /** 把当前视角写到 DOM */
  const apply = useCallback(() => {
    const el = worldRef.current;
    if (!el) return;
    const { x, y, scale } = view.current;
    el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
    // 标记完全抵消地图缩放，在屏幕上尺寸恒定
    el.style.setProperty('--inv-scale', String(1 / Math.pow(scale, markerInvExp)));
    // 细节档位：缩得比阈值小就收起标签（只在跨阈值时写 DOM，不触发 React 重渲染）
    const detail = scale >= detailScale ? 'high' : 'low';
    if (el.dataset.detail !== detail) el.dataset.detail = detail;
  }, [detailScale, markerInvExp]);

  /** 限制拖拽范围：地图不能被拖出视口 */
  const clampView = useCallback(() => {
    const { w, h } = size.current;
    const { scale } = view.current;
    const ww = worldSize.w * scale;
    const wh = worldSize.h * scale;
    view.current.x = ww <= w ? (w - ww) / 2 : clamp(view.current.x, w - ww, 0);
    view.current.y = wh <= h ? (h - wh) / 2 : clamp(view.current.y, h - wh, 0);
  }, [worldSize.h, worldSize.w]);

  const stopMotion = useCallback(() => {
    tweenRef.current?.cancel();
    tweenRef.current = null;
    cancelAnimationFrame(inertiaRef.current);
  }, []);

  /** 以视口内某个像素点为基准缩放 */
  const zoomAt = useCallback(
    (px: number, py: number, nextScale: number) => {
      const s0 = view.current.scale;
      const s1 = clamp(nextScale, scaleRange.min, scaleRange.max);
      const wx = (px - view.current.x) / s0;
      const wy = (py - view.current.y) / s0;
      view.current.scale = s1;
      view.current.x = px - wx * s1;
      view.current.y = py - wy * s1;
      clampView();
      apply();
    },
    [apply, clampView, scaleRange.max, scaleRange.min],
  );

  /** 可用区域（扣掉面板占位）的中心 */
  const freeCenter = useCallback(() => {
    const { w, h } = size.current;
    const { left, right, top, bottom } = insets.current;
    return {
      cx: left + (w - left - right) / 2,
      cy: top + (h - top - bottom) / 2,
    };
  }, []);

  /** 世界坐标版本的 flyTo */
  const flyToWorld = useCallback(
    (wx: number, wy: number, options: FlyOptions = {}) => {
      stopMotion();
      const from = { ...view.current };
      const toScale = clamp(
        Math.max(options.scale ?? from.scale, options.minScale ?? 0),
        scaleRange.min,
        scaleRange.max,
      );
      const { cx, cy } = freeCenter();
      const toX = cx + (options.offsetX ?? 0) - wx * toScale;
      const toY = cy + (options.offsetY ?? 0) - wy * toScale;
      tweenRef.current = tween(
        MAP_MS.fly,
        (t) => {
          view.current.scale = from.scale + (toScale - from.scale) * t;
          view.current.x = from.x + (toX - from.x) * t;
          view.current.y = from.y + (toY - from.y) * t;
          clampView();
          apply();
        },
        () => {
          tweenRef.current = null;
        },
      );
    },
    [apply, clampView, freeCenter, scaleRange.max, scaleRange.min, stopMotion],
  );

  const reset = useCallback(() => {
    flyToWorld(initialView.x, initialView.y, {
      scale: fitScale(size.current.w, size.current.h, fitBox, scaleRange),
    });
  }, [fitBox, flyToWorld, initialView.x, initialView.y, scaleRange]);

  const zoomBy = useCallback(
    (factor: number) => {
      stopMotion();
      const from = view.current.scale;
      const to = clamp(from * factor, scaleRange.min, scaleRange.max);
      const { cx, cy } = freeCenter();
      tweenRef.current = tween(
        MAP_MS.zoom,
        (t) => {
          zoomAt(cx, cy, from + (to - from) * t);
        },
        () => {
          tweenRef.current = null;
        },
      );
    },
    [freeCenter, scaleRange.max, scaleRange.min, stopMotion, zoomAt],
  );

  /** 初始化视角 + 监听容器尺寸 */
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const init = () => {
      const rect = el.getBoundingClientRect();
      size.current = { w: rect.width, h: rect.height };
      const scale = fitScale(rect.width, rect.height, fitBox, scaleRange);
      view.current = {
        scale,
        x: rect.width / 2 - initialView.x * scale,
        y: rect.height / 2 - initialView.y * scale,
      };
      clampView();
      apply();
    };

    init();

    const ro = new ResizeObserver(() => {
      const rect = el.getBoundingClientRect();
      size.current = { w: rect.width, h: rect.height };
      clampView();
      apply();
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [apply, clampView, fitBox, initialView.x, initialView.y, scaleRange]);

  /** 滚轮缩放：必须用非 passive 监听才能 preventDefault */
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      stopMotion();
      const rect = el.getBoundingClientRect();
      const factor = Math.exp(-e.deltaY * 0.0015);
      zoomAt(e.clientX - rect.left, e.clientY - rect.top, view.current.scale * factor);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [stopMotion, zoomAt]);

  useEffect(() => () => stopMotion(), [stopMotion]);

  // ---------- 拖拽 + 双指缩放 ----------
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    stopMotion();
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointers.current.size === 2) {
      // 第二根手指落下：切成缩放手势，丢弃进行中的拖拽
      drag.current = null;
      const [a, b] = [...pointers.current.values()];
      pinch.current = {
        dist: Math.hypot(b.x - a.x, b.y - a.y) || 1,
        scale: view.current.scale,
        midX: (a.x + b.x) / 2,
        midY: (a.y + b.y) / 2,
      };
      return;
    }

    dragged.current = false;
    drag.current = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: view.current.x,
      originY: view.current.y,
      prevX: e.clientX,
      prevY: e.clientY,
      lastTime: performance.now(),
      vx: 0,
      vy: 0,
      moved: false,
    };
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    // 双指：按两指间距变化缩放，同时跟随中点平移
    const p = pinch.current;
    if (p && pointers.current.size >= 2) {
      const [a, b] = [...pointers.current.values()];
      const dist = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const midX = (a.x + b.x) / 2;
      const midY = (a.y + b.y) / 2;
      const rect = e.currentTarget.getBoundingClientRect();

      // 先按中点位移平移，再以新中点为基准缩放
      view.current.x += midX - p.midX;
      view.current.y += midY - p.midY;
      zoomAt(midX - rect.left, midY - rect.top, p.scale * (dist / p.dist));

      p.midX = midX;
      p.midY = midY;
      dragged.current = true;
      return;
    }

    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;

    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;

    // 移动超过阈值才算拖拽，否则算点击（这样点在标记上也能拖地图）
    if (!d.moved) {
      if (Math.hypot(dx, dy) < 5) return;
      d.moved = true;
      dragged.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      e.currentTarget.dataset.dragging = 'true';
    }

    const now = performance.now();
    const dt = Math.max(1, now - d.lastTime);
    d.vx = ((e.clientX - d.prevX) / dt) * 16;
    d.vy = ((e.clientY - d.prevY) / dt) * 16;
    d.prevX = e.clientX;
    d.prevY = e.clientY;
    d.lastTime = now;

    view.current.x = d.originX + dx;
    view.current.y = d.originY + dy;
    clampView();
    apply();
  };

  const endDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId);

    // 手指抬起一半：结束缩放，剩下那根接着拖（从当前视角重新起算，避免跳变）
    if (pinch.current) {
      pinch.current = null;
      const [rest] = [...pointers.current.entries()];
      if (rest) {
        const [id, pos] = rest;
        drag.current = {
          id,
          startX: pos.x,
          startY: pos.y,
          originX: view.current.x,
          originY: view.current.y,
          prevX: pos.x,
          prevY: pos.y,
          lastTime: performance.now(),
          vx: 0,
          vy: 0,
          moved: true,
        };
      }
      if (pointers.current.size === 0) {
        setTimeout(() => {
          dragged.current = false;
        }, 0);
      }
      return;
    }

    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    delete e.currentTarget.dataset.dragging;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    // 松手惯性
    if (d.moved) {
      let vx = d.vx;
      let vy = d.vy;
      const step = () => {
        vx *= 0.92;
        vy *= 0.92;
        view.current.x += vx;
        view.current.y += vy;
        clampView();
        apply();
        if (Math.abs(vx) > 0.4 || Math.abs(vy) > 0.4) {
          inertiaRef.current = requestAnimationFrame(step);
        }
      };
      inertiaRef.current = requestAnimationFrame(step);
    }

    // click 事件在 pointerup 之后触发，等它判断完再复位
    setTimeout(() => {
      dragged.current = false;
    }, 0);
  };

  // ---------- 键盘 ----------
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    const step = 90;
    const pan = (dx: number, dy: number) => {
      stopMotion();
      const from = { ...view.current };
      tweenRef.current = tween(MAP_MS.pan, (t) => {
        view.current.x = from.x + dx * t;
        view.current.y = from.y + dy * t;
        clampView();
        apply();
      });
    };
    switch (e.key) {
      case 'ArrowLeft':
        pan(step, 0);
        break;
      case 'ArrowRight':
        pan(-step, 0);
        break;
      case 'ArrowUp':
        pan(0, step);
        break;
      case 'ArrowDown':
        pan(0, -step);
        break;
      case '+':
      case '=':
        zoomBy(1.25);
        break;
      case '-':
      case '_':
        zoomBy(0.8);
        break;
      case '0':
        reset();
        break;
      default:
        return;
    }
    e.preventDefault();
  };

  // ---------- 对外适配器 ----------
  const api: MapAdapter = {
    kind: 'canvas',
    flyTo: (target, options?: FlyOptions) => {
      if (!projector) {
        throw new Error('MapCanvas 需要 projector 才能按经纬度 flyTo；请传 projector 或直接用世界坐标');
      }
      const { x, y } = projector(target);
      flyToWorld(x, y, options);
    },
    reset,
    zoomBy,
    wasDragged: () => dragged.current,
    setInsets: (next) => {
      insets.current = { ...insets.current, ...next };
    },
  };

  return (
    <MapContext.Provider value={api}>
      <div className="relative h-full w-full overflow-hidden">
        <div
          ref={containerRef}
          tabIndex={0}
          role="application"
          aria-label={label}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onKeyDown={onKeyDown}
          className="relative h-full w-full cursor-grab overflow-hidden bg-bg-0 outline-none select-none touch-none data-[dragging=true]:cursor-grabbing"
        >
          <div
            ref={worldRef}
            className="absolute top-0 left-0 origin-top-left"
            style={{ width: worldSize.w, height: worldSize.h }}
          >
            {world}
          </div>
        </div>

        {overlay}
      </div>
    </MapContext.Provider>
  );
}
