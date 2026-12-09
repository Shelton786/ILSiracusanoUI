/**
 * 全局类型。
 *
 * 坐标约定：数据文件里只写 GCJ-02 经纬度（geo），
 * 世界像素坐标（x / y）由 lib/geo.ts 在读取时投影出来。
 * 这样将来把底图换成高德时，数据文件不用改。
 */

/** 地点状态：已通关 / 可进入 / 未解锁 */
export type NodeState = 'done' | 'open' | 'locked';

/** 程序化美术卡的图样类型 */
export type ArtKind =
  | 'gov'
  | 'hotel'
  | 'auto'
  | 'cafe'
  | 'street'
  | 'pizza'
  | 'park'
  | 'theater'
  | 'prison'
  | 'court'
  | 'hospital'
  | 'florist';

/** GCJ-02 经纬度 */
export interface GeoPoint {
  lng: number;
  lat: number;
}

/** 地图上的一个地点 */
export interface LocationNode {
  id: string;
  /** 地点名（原作文案） */
  name: string;
  /** 关联关卡编号，仅用于展示 */
  code: string;
  /** GCJ-02 坐标（数据文件里的唯一坐标来源） */
  geo: GeoPoint;
  /** 世界像素坐标，由 lib/geo.ts 投影得到 */
  x: number;
  y: number;
  /** 是否带 EX（挑战）内容 */
  ex?: boolean;
  state: NodeState;
  art: ArtKind;
  /** 地点说明（聚焦态左下角面板） */
  desc: string;
  /** 剧情探索模式里该地点是否仍未探明（问号标记） */
  unknown?: boolean;
}

/** 两个锚点之间的橙色虚线路线 */
export interface Route {
  from: string;
  to: string;
}

/* ---------------- 关卡层 ---------------- */

/** 关卡类型：行动前 / 行动后 / 幕间 */
export type StageType = 'pre' | 'post' | 'interlude';

export interface Reward {
  id: string;
  name: string;
  /** 奖励图标样式 */
  kind: 'material' | 'chip' | 'furniture' | 'currency';
}

export interface Stage {
  id: string;
  /** 编号，如 IS-1 */
  code: string;
  name: string;
  type: StageType;
  chapterId: string;
  /** 关联的地点 id（地图联动） */
  nodeId: string;
  /** 推荐平均等级 */
  recommended: { label: string; level: string };
  desc: string;
  /** 机制说明，如 <血债账簿> */
  mechanic?: { title: string; text: string };
  /** 完成度：3 枚常规星 + 1 枚突袭星 */
  stars: { normal: number; raid: boolean };
  /** 突袭模式是否可用 */
  raidAvailable: boolean;
  /** 演习是否可用 */
  drillAvailable: boolean;
  /** 理智消耗 */
  apCost: number;
  rewards: Reward[];
}

export interface Chapter {
  id: string;
  name: string;
  /** 意大利语副标题 */
  nameIt: string;
  code: string;
  stageIds: string[];
}

/* ---------------- 剧情探索 ---------------- */

/** 线索条目：普通线索 / 分支（选择前往） */
export interface StoryItem {
  id: string;
  kind: 'clue' | 'branch';
  text: string;
  /** 分支：前往的地点 */
  targetNodeId?: string;
  /** 分支：触发的对话场景 */
  sceneId?: string;
}

export interface DialogueLine {
  id: string;
  /** npc = 左侧气泡；me = 右侧气泡 */
  side: 'npc' | 'me';
  speaker: string;
  /** 头像底色 */
  tint: string;
  text: string;
}

export interface DialogueChoice {
  label: string;
  /** 选择后跳转的场景；缺省表示结束对话 */
  nextSceneId?: string;
}

export interface DialogueScene {
  id: string;
  title: string;
  nodeId: string;
  lines: DialogueLine[];
  choices?: DialogueChoice[];
}

/* ---------------- 干员 ---------------- */

export type PortraitKind = 'wolf' | 'falcon' | 'scribe' | 'guard';

export interface Operator {
  id: string;
  /** 英文名（衬线大写） */
  nameEn: string;
  /** 中文名（暗红） */
  nameZh: string;
  /** 两段说明 */
  desc: [string, string];
  /** 背景与点缀色 */
  tint: string;
  /** 右上角圆形图标旁的数字 */
  badge: number;
  portrait: PortraitKind;
  /** 底部列表是否带 END 标签 */
  ended?: boolean;
}

/* ---------------- 视图状态 ---------------- */

/** 三个探索视图 + 干员界面（活动主界面按要求不做） */
export type ViewMode = 'map' | 'stages' | 'story' | 'operators';

/** 浮层 */
export type Overlay =
  | { type: 'dialogue'; sceneId: string }
  | { type: 'enemy'; stageId: string }
  | { type: 'minimap'; stageId: string };
