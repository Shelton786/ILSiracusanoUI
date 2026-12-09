import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  getChapters,
  getLocations,
  getOperators,
  getRoutes,
  getScenes,
  getStages,
  getStoryItems,
} from './lib/api';
import { useAppStore } from './store/useAppStore';
import { toMarkerItems, toMarkerVariant, toRouteItems } from './lib/adapt';
import { projector } from './lib/geo';
import {
  EASE,
  MapCanvas,
  MarkerLayer,
  RouteLayer,
  WORLD_H,
  WORLD_W,
  useLayout,
  useMapApi,
  type Insets,
  type Layout,
} from '@il-siracusano/ui';
import { CityBaseMap } from './components/map/CityBaseMap';
import { DemoMapControls } from './components/map/DemoMapControls';
import { TopNav } from './components/map/TopNav';
import { LocationInfo } from './components/panels/LocationInfo';
import { ReplayButton } from './components/panels/ReplayButton';
import { StageListPanel } from './components/panels/StageListPanel';
import { StageDetailPanel } from './components/panels/StageDetailPanel';
import { ActionBar } from './components/panels/ActionBar';
import { StoryPanel } from './components/panels/StoryPanel';
import { StoryFooter } from './components/panels/StoryFooter';
import { DialogueOverlay } from './components/overlays/DialogueOverlay';
import { InfoModal } from './components/overlays/InfoModal';
import { OperatorScreen } from './components/screens/OperatorScreen';
import { SanityCounter } from './components/ui/SanityCounter';
import type {
  Chapter,
  DialogueChoice,
  DialogueScene,
  LocationNode,
  Operator,
  Route,
  Stage,
  StoryItem,
  ViewMode,
} from './types';

/**
 * 探索系统入口。
 *
 * 分层：地图层（MapCanvas 内）→ 暗角 → 浮层（导航 / 面板 / 按钮栈 / 弹层）。
 * 三个探索视图共用同一张地图，差异只在面板层与浮层；干员界面整屏替换。
 *
 * 根元素挂 data-layout / data-wide，面板位置全部由 CSS 骨架决定（见 styles/index.css）。
 */
export default function App() {
  const layout = useLayout();
  const [nodes, setNodes] = useState<LocationNode[]>([]);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [stages, setStages] = useState<Stage[]>([]);
  const [items, setItems] = useState<StoryItem[]>([]);
  const [scenes, setScenes] = useState<DialogueScene[]>([]);
  const [operators, setOperators] = useState<Operator[]>([]);
  /** 当前对话是从哪个分支触发的（对话可能跨场景跳转，需要记住来源） */
  const [originItemId, setOriginItemId] = useState<string | null>(null);
  /** 进出干员界面时的闪白（对齐录屏的整屏切换） */
  const [flash, setFlash] = useState(0);

  const mode = useAppStore((s) => s.mode);
  const nodeId = useAppStore((s) => s.nodeId);
  const stageId = useAppStore((s) => s.stageId);
  const overlay = useAppStore((s) => s.overlay);
  const hoverId = useAppStore((s) => s.hoverId);
  const showRoutes = useAppStore((s) => s.showRoutes);
  const onlyEx = useAppStore((s) => s.onlyEx);
  const replayKey = useAppStore((s) => s.replayKey);
  const selectNode = useAppStore((s) => s.selectNode);
  const setHover = useAppStore((s) => s.setHover);
  const setStage = useAppStore((s) => s.setStage);
  const openOverlay = useAppStore((s) => s.openOverlay);
  const closeOverlay = useAppStore((s) => s.closeOverlay);
  const setMode = useAppStore((s) => s.setMode);
  const replay = useAppStore((s) => s.replay);
  const completeItem = useAppStore((s) => s.completeItem);

  useEffect(() => {
    let alive = true;
    Promise.all([
      getLocations(),
      getRoutes(),
      getChapters(),
      getStages(),
      getStoryItems(),
      getScenes(),
      getOperators(),
    ]).then(([n, r, c, s, i, sc, op]) => {
      if (!alive) return;
      setNodes(n);
      setRoutes(r);
      setChapters(c);
      setStages(s);
      setItems(i);
      setScenes(sc);
      setOperators(op);
    });
    return () => {
      alive = false;
    };
  }, []);

  // 全局快捷键：Esc 逐层收起；1–4 切换视图
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.key === 'Escape') {
        if (overlay) closeOverlay();
        else selectNode(null);
        return;
      }
      const map: Record<string, ViewMode> = {
        '1': 'map',
        '2': 'stages',
        '3': 'story',
        '4': 'operators',
      };
      if (map[e.key]) setMode(map[e.key]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [overlay, closeOverlay, selectNode, setMode]);

  // 进出干员界面 → 一次闪白
  const prevMode = useRef<ViewMode>(mode);
  useEffect(() => {
    const from = prevMode.current;
    if (from !== mode) {
      prevMode.current = mode;
      if (from === 'operators' || mode === 'operators') setFlash((n) => n + 1);
    }
  }, [mode]);

  const stage = stages.find((s) => s.id === stageId) ?? null;
  const selectedNode = nodes.find((n) => n.id === nodeId) ?? null;
  const scene = overlay?.type === 'dialogue' ? (scenes.find((s) => s.id === overlay.sceneId) ?? null) : null;
  const modalStage =
    overlay && overlay.type !== 'dialogue'
      ? (stages.find((s) => s.id === overlay.stageId) ?? null)
      : null;

  /** 三个视图里「当前高亮的标记」 */
  const activeNodeId = mode === 'stages' ? (stage?.nodeId ?? nodeId) : nodeId;
  /** 干员界面整屏替换，地图被盖住，保持地点层形态免得白播一遍入场 */
  const markerVariant = toMarkerVariant(mode === 'operators' ? 'map' : mode);

  /** 题材数据 → UI 包的通用标记 / 路线 */
  const markerItems = useMemo(() => toMarkerItems(nodes), [nodes]);
  const routeItems = useMemo(() => toRouteItems(routes), [routes]);

  /** EX 开关打开时，不含挑战内容的地点变暗 */
  const dimmedIds = useMemo(
    () => new Set(onlyEx ? nodes.filter((n) => !n.ex).map((n) => n.id) : []),
    [nodes, onlyEx],
  );

  /** 打开对话；itemId 缺省时按场景反查所属分支 */
  const openScene = (sceneId: string, itemId?: string) => {
    if (itemId) setOriginItemId(itemId);
    else setOriginItemId(items.find((i) => i.sceneId === sceneId)?.id ?? null);
    openOverlay({ type: 'dialogue', sceneId });
  };

  /** 点击地图标记（UI 包只认 MarkerItem，这里按 id 找回题材数据） */
  const onSelectMarker = (markerId: string) => {
    const node = nodes.find((n) => n.id === markerId);
    if (!node) return;
    if (mode === 'map') {
      selectNode(nodeId === node.id ? null : node.id);
      return;
    }
    if (mode === 'stages') {
      const st = stages.find((s) => s.nodeId === node.id);
      setStage(st ? st.id : null);
      selectNode(node.id);
      return;
    }
    if (mode === 'story') {
      const sc = scenes.find((s) => s.nodeId === node.id);
      selectNode(node.id);
      if (sc) openScene(sc.id);
    }
  };

  /** 剧情层：点击分支 → 飞向地点并触发对话 */
  const onPickBranch = (item: StoryItem) => {
    if (!item.targetNodeId || !item.sceneId) return;
    selectNode(item.targetNodeId);
    openScene(item.sceneId, item.id);
  };

  const onChoose = (choice: DialogueChoice) => {
    if (choice.nextSceneId) {
      openOverlay({ type: 'dialogue', sceneId: choice.nextSceneId });
      return;
    }
    finishDialogue();
  };

  const finishDialogue = () => {
    if (originItemId) completeItem(originItemId);
    setOriginItemId(null);
    closeOverlay();
  };

  const ready = nodes.length > 0 && chapters.length > 0;

  return (
    <MotionConfig reducedMotion="user">
      <main
        data-layout={layout.mode}
        data-wide={layout.wide}
        className="relative h-full w-full overflow-hidden bg-bg-0"
      >
        <MapCanvas
          projector={projector}
          world={
            <>
              {/* 关卡层：底图变灰 + 蓝图网格，标记与路线保持原亮度 */}
              <div
                className={mode === 'stages' ? 'map-overview' : undefined}
                style={{ width: WORLD_W, height: WORLD_H }}
              >
                <CityBaseMap />
              </div>
              <RouteLayer
                items={markerItems}
                routes={routeItems}
                visible={showRoutes}
                worldSize={{ w: WORLD_W, h: WORLD_H }}
              />
              <MarkerLayer
                items={markerItems}
                variant={markerVariant}
                selectedId={activeNodeId}
                hoveredId={hoverId}
                dimmedIds={dimmedIds}
                replayKey={replayKey}
                onSelect={(item) => onSelectMarker(item.id)}
                onHover={setHover}
              />
            </>
          }
          overlay={
            <>
              {/* 暗角：压在地图上，不参与拖拽 */}
              <div className="vignette pointer-events-none absolute inset-0 z-10" />

              {/* 把视图状态同步到地图：面板占位、进入视图时的视角、关卡与剧情联动 */}
              <MapDirector nodes={nodes} stages={stages} chapters={chapters} layout={layout} />

              <TopNav />

              <AnimatePresence>
                {mode === 'map' && <DemoMapControls key="controls" nodes={nodes} />}
              </AnimatePresence>

              {/* 地点层：聚焦说明 / 再次回顾（同一位置二选一，所以用 wait） */}
              <AnimatePresence mode="wait">
                {mode === 'map' &&
                  (selectedNode ? (
                    <LocationInfo
                      key="info"
                      node={selectedNode}
                      onClose={() => selectNode(null)}
                    />
                  ) : (
                    <ReplayButton key="replay" onClick={replay} />
                  ))}
              </AnimatePresence>

              {/* 关卡层 / 剧情层：各自带 key，退场动画才会执行 */}
              <AnimatePresence>
                {mode === 'stages' && (
                  <SanityCounter key="sanity" need={stage?.apCost ?? 0} />
                )}
                {mode === 'stages' && (
                  <StageListPanel key="stage-list" chapters={chapters} stages={stages} />
                )}
                {/* 面板整体进出有位移动画；切换关卡时内容即时替换，所以 key 固定 */}
                {mode === 'stages' && stage && (
                  <StageDetailPanel
                    key="stage-detail"
                    stage={stage}
                    node={nodes.find((n) => n.id === stage.nodeId) ?? null}
                  />
                )}
                {mode === 'stages' && <ActionBar key="action-bar" stage={stage} />}

                {mode === 'story' && (
                  <StoryPanel key="story-panel" items={items} onPick={onPickBranch} />
                )}
                {mode === 'story' && <StoryFooter key="story-footer" items={items} />}

                {/* 干员界面：整屏替换 */}
                {mode === 'operators' && (
                  <OperatorScreen key="operators" operators={operators} />
                )}
              </AnimatePresence>

              {/* 浮层 */}
              <AnimatePresence>
                {scene && (
                  <DialogueOverlay
                    key={scene.id}
                    scene={scene}
                    onChoose={onChoose}
                    onFinish={finishDialogue}
                  />
                )}
                {modalStage && overlay && overlay.type !== 'dialogue' && (
                  <InfoModal
                    key={`modal-${overlay.type}`}
                    type={overlay.type}
                    stage={modalStage}
                    onClose={closeOverlay}
                  />
                )}
              </AnimatePresence>

              {/* 整屏切换的闪白 */}
              {flash > 0 && (
                <motion.div
                  key={flash}
                  aria-hidden="true"
                  initial={{ opacity: 0.5 }}
                  animate={{ opacity: 0 }}
                  transition={{ duration: 0.24, ease: EASE }}
                  onAnimationComplete={() => setFlash(0)}
                  className="pointer-events-none absolute inset-0 z-50 bg-white"
                />
              )}

              {/* 载入态：数据还没到 */}
              {!ready && (
                <div className="pointer-events-none absolute inset-0 z-50 grid place-items-center">
                  <p className="text-sm tracking-widest text-ink-3">载入中…</p>
                </div>
              )}
            </>
          }
        />
      </main>
    </MotionConfig>
  );
}

/**
 * 视图状态 → 地图行为。
 *
 * 放在 MapCanvas 内部，才能拿到地图适配器。
 * 负责：面板占位（insets）、进入视图时的概览视角、关卡/剧情切换时飞向对应地点。
 */
function MapDirector({
  nodes,
  stages,
  chapters,
  layout,
}: {
  nodes: LocationNode[];
  stages: Stage[];
  chapters: Chapter[];
  layout: Layout;
}) {
  const api = useMapApi();
  const mode = useAppStore((s) => s.mode);
  const stageId = useAppStore((s) => s.stageId);
  const chapterId = useAppStore((s) => s.chapterId);
  const nodeId = useAppStore((s) => s.nodeId);
  const setStage = useAppStore((s) => s.setStage);

  // 面板占位：面板在哪一侧，地图就把内容居中到剩余区域
  useEffect(() => {
    api.setInsets(panelInsets(layout, mode));
  }, [api, mode, layout]);

  // 进入视图：关卡层选中本章第一关；两个视图都回到概览视角
  useEffect(() => {
    if (mode === 'stages') {
      const chapter = chapters.find((c) => c.id === chapterId) ?? chapters[0];
      if (chapter && !stageId) setStage(chapter.stageIds[0] ?? null);
    }
    api.reset();
    // 只在切换视图时执行一次
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  // 布局档位变了（转屏 / 改窗口宽度）：重新取概览缩放
  useEffect(() => {
    api.reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layout.mode]);

  // 关卡切换：飞向对应地点（列表点选与地图点选共用同一条路径）
  useEffect(() => {
    if (mode !== 'stages' || !stageId) return;
    const st = stages.find((s) => s.id === stageId);
    const node = st && nodes.find((n) => n.id === st.nodeId);
    if (node) api.flyTo(node.geo, { minScale: 0.8 });
  }, [api, mode, stageId, stages, nodes]);

  // 剧情层：选中地点时飞过去
  useEffect(() => {
    if (mode !== 'story' || !nodeId) return;
    const node = nodes.find((n) => n.id === nodeId);
    if (node) api.flyTo(node.geo, { minScale: 0.85 });
  }, [api, mode, nodeId, nodes]);

  return null;
}

/** 读根元素上的面板尺寸变量（CSS 骨架里按布局档位定义） */
function cssVar(name: string, fallback: number): number {
  const el = document.querySelector<HTMLElement>('[data-layout]');
  if (!el) return fallback;
  const n = parseFloat(getComputedStyle(el).getPropertyValue(name));
  return Number.isFinite(n) ? n : fallback;
}

/** 按布局与视图给出地图需要让出的边距 */
function panelInsets(layout: Layout, mode: ViewMode): Insets {
  if (mode === 'map' || mode === 'operators') {
    return { left: 0, right: 0, top: 0, bottom: 0 };
  }

  const listW = cssVar('--list-w', 360);
  const detailW = cssVar('--detail-w', 400);
  const navH = cssVar('--nav-h', 64);
  const actionH = cssVar('--action-h', 73);
  const vh = window.innerHeight;

  // 堆叠：列表在顶部、详情在底部（按 CSS 里的 max-height 上限让位）
  if (layout.mode === 'stack') {
    return {
      left: 0,
      right: 0,
      top: Math.round(vh * 0.34),
      bottom: mode === 'stages' ? Math.round(vh * 0.38) + actionH : 0,
    };
  }

  // 横屏矮屏 / 桌面：左右侧栏
  return {
    left: listW,
    right: mode === 'stages' ? detailW : 0,
    top: layout.mode === 'landscape' ? navH : 0,
    bottom: layout.mode === 'landscape' && mode === 'stages' ? actionH : 0,
  };
}
