/**
 * 数据访问层。
 *
 * 现在直接读 src/data/*.json；将来接后端（Node.js / Cloudflare D1）时，
 * 只需要把这里的实现换成 fetch('/api/...')，上层组件不用改。
 */
import rawNodes from '../data/nodes.json';
import rawChapters from '../data/chapters.json';
import rawStages from '../data/stages.json';
import rawStory from '../data/story.json';
import rawOperators from '../data/operators.json';
import { geoToWorld } from './geo';
import type {
  Chapter,
  DialogueScene,
  LocationNode,
  Operator,
  Route,
  Stage,
  StoryItem,
} from '../types';

interface RawNode extends Omit<LocationNode, 'x' | 'y'> {}
interface NodesFile {
  locations: RawNode[];
  routes: Route[];
}
interface ChaptersFile {
  chapters: Chapter[];
}
interface StagesFile {
  stages: Stage[];
}
interface StoryFile {
  items: StoryItem[];
  scenes: DialogueScene[];
}
interface OperatorsFile {
  operators: Operator[];
}

const nodes = rawNodes as NodesFile;
const chapters = rawChapters as ChaptersFile;
const stages = rawStages as StagesFile;
const story = rawStory as StoryFile;
const operators = rawOperators as unknown as OperatorsFile;

/** 全部地点（经纬度在此投影为世界像素坐标） */
export async function getLocations(): Promise<LocationNode[]> {
  return nodes.locations.map((n) => ({ ...n, ...geoToWorld(n.geo) }));
}

/** 全部路线 */
export async function getRoutes(): Promise<Route[]> {
  return nodes.routes;
}

/** 全部章节 */
export async function getChapters(): Promise<Chapter[]> {
  return chapters.chapters;
}

/** 全部关卡 */
export async function getStages(): Promise<Stage[]> {
  return stages.stages;
}

/** 剧情层的线索与分支（按推进顺序） */
export async function getStoryItems(): Promise<StoryItem[]> {
  return story.items;
}

/** 全部对话场景 */
export async function getScenes(): Promise<DialogueScene[]> {
  return story.scenes;
}

/** 全部干员 */
export async function getOperators(): Promise<Operator[]> {
  return operators.operators;
}
