import { create } from 'zustand';
import type { Overlay, ViewMode } from '../types';

/**
 * 视图状态机。
 *
 * 只放「界面状态」，不放数据 —— 数据在 src/data/*.json，通过 lib/api.ts 读取。
 *
 * 三个探索视图共用同一张地图，差异只在面板层与浮层：
 *   map    地点层：自由浏览，聚焦地点看说明
 *   stages 关卡层：左侧关卡列表 + 右侧关卡详情 + 底部操作条
 *   story  剧情层：左侧线索/分支列表 + 对话浮层
 *   operators 干员界面：整屏替换（不走地图）
 */
interface AppState {
  mode: ViewMode;
  /** 视图栈，供左上角「返回」回退 */
  history: ViewMode[];

  /** 当前章节 */
  chapterId: string;
  /** 当前关卡（关卡层） */
  stageId: string | null;
  /** 当前聚焦地点（地图层 / 关卡层联动） */
  nodeId: string | null;
  hoverId: string | null;

  /** 浮层：对话 / 敌方情报 / 地图预览 */
  overlay: Overlay | null;

  /** 侦察开关：展开全部地点标签 */
  showLabels: boolean;
  /** 观测开关：显示路线 */
  showRoutes: boolean;
  /** EX 开关：只显示带挑战内容的地点 */
  onlyEx: boolean;
  /** 每次 +1 都会重播标记入场动画（「再次回顾」） */
  replayKey: number;

  /** 突袭模式 */
  raid: boolean;
  /** 代理指挥 */
  proxy: boolean;
  /** 理智 */
  sanity: { cur: number; max: number };

  /** 窄屏：详情面板是否折叠（把地图让出来） */
  detailCollapsed: boolean;

  /** 剧情层已完成的条目 id */
  doneItemIds: string[];
  /** 已领取的报酬 id */
  claimedRewardIds: string[];

  setMode: (mode: ViewMode) => void;
  back: () => void;
  setChapter: (id: string) => void;
  setStage: (id: string | null) => void;
  selectNode: (id: string | null) => void;
  setHover: (id: string | null) => void;
  openOverlay: (overlay: Overlay) => void;
  closeOverlay: () => void;
  toggleLabels: () => void;
  toggleRoutes: () => void;
  toggleEx: () => void;
  toggleRaid: () => void;
  toggleProxy: () => void;
  toggleDetail: () => void;
  replay: () => void;
  completeItem: (id: string) => void;
  claimReward: (id: string) => void;
  spendSanity: (cost: number) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  mode: 'map',
  history: [],
  chapterId: 'ch1',
  stageId: null,
  nodeId: null,
  hoverId: null,
  overlay: null,
  showLabels: true,
  showRoutes: true,
  onlyEx: false,
  replayKey: 0,
  raid: false,
  proxy: false,
  sanity: { cur: 127, max: 209 },
  detailCollapsed: false,
  doneItemIds: [],
  claimedRewardIds: [],

  setMode: (mode) =>
    set((s) =>
      s.mode === mode
        ? { mode }
        : { mode, history: [...s.history, s.mode], overlay: null, raid: false },
    ),

  back: () => {
    const { history } = get();
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    set({ mode: prev, history: history.slice(0, -1), overlay: null, raid: false });
  },

  setChapter: (id) => set({ chapterId: id, stageId: null, raid: false }),
  // 选关时把折叠的详情面板展开，否则看不到刚选的关卡
  setStage: (id) => set({ stageId: id, raid: false, detailCollapsed: false }),
  selectNode: (id) => set({ nodeId: id }),
  setHover: (id) => set({ hoverId: id }),

  openOverlay: (overlay) => set({ overlay }),
  closeOverlay: () => set({ overlay: null }),

  toggleLabels: () => set((s) => ({ showLabels: !s.showLabels })),
  toggleRoutes: () => set((s) => ({ showRoutes: !s.showRoutes })),
  toggleEx: () => set((s) => ({ onlyEx: !s.onlyEx })),
  toggleRaid: () => set((s) => ({ raid: !s.raid })),
  toggleProxy: () => set((s) => ({ proxy: !s.proxy })),
  toggleDetail: () => set((s) => ({ detailCollapsed: !s.detailCollapsed })),

  replay: () => set((s) => ({ replayKey: s.replayKey + 1, nodeId: null })),

  completeItem: (id) =>
    set((s) => (s.doneItemIds.includes(id) ? s : { doneItemIds: [...s.doneItemIds, id] })),

  claimReward: (id) =>
    set((s) => (s.claimedRewardIds.includes(id) ? s : { claimedRewardIds: [...s.claimedRewardIds, id] })),

  spendSanity: (cost) =>
    set((s) => ({ sanity: { ...s.sanity, cur: Math.max(0, s.sanity.cur - cost) } })),
}));
