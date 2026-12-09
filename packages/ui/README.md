# @il-siracusano/ui

叙拉古风格的地图探索界面组件：**地图容器、标记、路线、按钮栈、图标与设计 token**。

这一层只提供与题材无关的界面能力。关卡、剧情、干员、漫展活动……这些**数据模型由使用方持有**，通过 props 传进来。所以包里没有 `Stage` / `Operator` / `Chapter` 这类类型。

演示工程见 [`apps/demo`](../../apps/demo)，它是本包的一个完整使用示例。

---

## 安装

本包**只导出源码**（`.tsx` / `.ts` / `.css`），不预构建 `dist`。使用方的打包器直接编译它，类型与源码一一对应，改了立刻生效。

### 方式一：git submodule + file: 协议（推荐）

在**使用方仓库**里：

```bash
git submodule add git@github.com:Shelton786/ILSiracusanoUI.git vendor/ILSiracusanoUI
```

然后在使用方的 `package.json` 里：

```json
{
  "dependencies": {
    "@il-siracusano/ui": "file:./vendor/ILSiracusanoUI/packages/ui"
  }
}
```

```bash
npm install
```

好处：可以同时改 UI 包和使用方，改完立刻生效，调试链路最短。

> **注意**：`file:` 协议会把包**符号链接**到真实路径，因此包内的 `import react` 会从
> `packages/ui` 往上解析到**本仓库根的 `node_modules`**。如果使用方的 React 版本与本仓库不同，
> 运行时会出现两套 React 实例，报 `Cannot read properties of null (reading 'useRef')`。
> 解决方式见下方「必做的四项配置」第 4 项。

### 方式二：直接从仓库地址装

```bash
npm install git+ssh://git@github.com/Shelton786/ILSiracusanoUI.git#path:packages/ui
```

代价：改 UI 包要先提交推送再 reinstall。

### 克隆本仓库自己开发

```bash
git clone git@github.com:Shelton786/ILSiracusanoUI.git
cd ILSiracusanoUI
npm install          # npm workspaces，会自动链接 packages/ui
npm run dev          # 跑演示工程
```

---

## 必做的四项配置

这四步漏了任何一步都会出问题（样式丢失、布局错乱或运行时报错），务必都配。

### 1. peer 依赖

本包不自带 React 与 framer-motion，使用方需自己装：

```bash
npm install react@^18 react-dom@^18 framer-motion@^11
```

要求：**React 18**、framer-motion ≥ 11。本包按 React 18 开发和验证；React 19 尚未验证。

### 2. Tailwind 的 content 要扫到包内源码

包内组件用了 Tailwind 类名，**使用方的 `tailwind.config.js` 必须把包路径加进 `content`**，否则这些类不会被生成：

```js
export default {
  content: [
    './index.html',
    './src/**/*.{ts,tsx}',
    // 关键：指向包内源码（按你的实际路径调整）
    './vendor/ILSiracusanoUI/packages/ui/src/**/*.{ts,tsx}',
  ],
  future: { hoverOnlyWhenSupported: true },
  // ...
};
```

> **Tailwind 版本**：本包按 **Tailwind CSS 3** 开发（`@tailwind` 指令 + `tailwind.config.js`）。
> Tailwind v4 已移除 PostCSS 插件的直接用法，配置方式不同，**暂不支持**。

### 3. 样式引入方式与顺序

**必须用 JS import，不能用 CSS 的 `@import`。**

CSS 规范要求 `@import` 出现在文件最前面，而 `@tailwind` 指令必须在它后面——两者无法共存。写在 `@tailwind` 之后的 `@import` 会被 PostCSS 丢弃，**而且不报错**：构建照常成功，产物里却一行标记样式都没有，标记会塌成一堆没有定位的散块。

在入口文件里按这个顺序引入：

```tsx
// src/main.tsx
import './styles/index.css';          // ① 使用方自己的 Tailwind 与页面骨架
import '@il-siracusano/ui/tokens.css'; // ② 设计变量
import '@il-siracusano/ui/ui.css';     // ③ 通用样式（按钮栈、标记几何……）
```

`tokens.css` 定义 CSS 变量，`ui.css` 是不分层的普通 CSS（**刻意没包 `@layer`**——包进去会降低优先级，可能被使用方的 utilities 反过来盖掉）。所以 `ui.css` 要放在使用方样式**之后**，让标记几何不会被页面骨架里的规则盖掉。

`ui.css` 包含：按钮栈、装饰母题、地图标记几何、滚动条、触屏适配、减弱动效。
**不包含**页面骨架（面板位置、导航条等）——那部分与题材相关，由使用方自己写。

### 4. Vite 要 dedupe React 与 framer-motion

用 `file:` 或 submodule 接入时，**这一步不能省**，否则运行时会报
`Cannot read properties of null (reading 'useRef')`——页面能构建，但一个组件都不渲染。

原因：符号链接让包内 `import react` 解析到**本仓库根的 `node_modules`**，
而使用方自己的 `node_modules` 里还有另一份 React。两套实例并存，hooks 全部失效。

```ts
// vite.config.ts
export default defineConfig({
  plugins: [react()],
  resolve: {
    // 强制全局只用一个实例
    dedupe: ['react', 'react-dom', 'framer-motion'],
  },
  // 开发时还需要允许读取 vendor 目录（包在仓库外）
  server: { fs: { allow: ['..'] } },
});
```

同时**让使用方的 React 版本与本仓库一致（React 18）**，避免 dedupe 之后仍然拿到不兼容的版本。

> 用 npm workspaces 在同一仓库内引用（如本仓库的 `apps/demo`）不需要这项——依赖被提升到根 `node_modules`，天然只有一份。

---

## 最小可运行示例

```tsx
import {
  MapCanvas,
  MarkerLayer,
  RouteLayer,
  useMapApi,
  createProjector,
  type MarkerItem,
  type RouteItem,
} from '@il-siracusano/ui';
import './styles/index.css';
import '@il-siracusano/ui/tokens.css';
import '@il-siracusano/ui/ui.css';

/** 世界尺寸。RouteLayer 的 worldSize 必须与 MapCanvas 的 worldSize 一致 */
const WORLD = { w: 2600, h: 1700 };

/** 投影器：经纬度 ⇄ 世界像素。接高德后换成 SDK 的 lngLatToContainer */
const project = createProjector({ worldSize: WORLD, anchor: { lng: 121.47, lat: 31.23 } });

const mk = (
  id: string,
  name: string,
  geo: { lng: number; lat: number },
  state: MarkerItem['state'],
): MarkerItem => ({
  id,
  name,
  ...project.toWorld(geo),   // → { x, y }
  geo,
  state,
  renderArt: () => <img src={`/poster-${id}.jpg`} className="h-full w-full object-cover" />,
});

const items: MarkerItem[] = [
  mk('a', '会展中心', { lng: 121.47, lat: 31.23 }, 'open'),
  mk('b', '主题馆', { lng: 121.48, lat: 31.24 }, 'done'),
];

const routes: RouteItem[] = [{ from: 'a', to: 'b' }];

export default function App() {
  return (
    <div className="h-screen w-screen">
      <MapCanvas
        worldSize={WORLD}
        world={
          <>
            <RouteLayer items={items} routes={routes} worldSize={WORLD} />
            <MarkerLayer items={items} variant="labeled" onSelect={(it) => console.log(it.id)} />
          </>
        }
        overlay={<ResetButton />}
      />
    </div>
  );
}

/** 必须在 MapCanvas 内部才能拿到地图接口 */
function ResetButton() {
  const api = useMapApi();
  return <button onClick={() => api.reset()}>复位</button>;
}
```

要点：

- `world` 放在世界里，跟着拖拽缩放；`overlay` 固定在视口上（面板、按钮栈、导航）。
- `useMapApi()` 只能在 `<MapCanvas>` 子树里调用。
- `MapCanvas` 的父容器必须有明确高度（`h-full` / `h-screen`）。

---

## 导出清单

### 地图

| 导出 | 说明 |
| --- | --- |
| `MapCanvas` | 地图容器。自写 pan/zoom、惯性、滚轮、键盘、触屏双指缩放。视角存 ref 直接改 DOM，拖拽不触发 React 重渲染 |
| `useMapApi` | 拿到 `MapAdapter`（`flyTo` / `reset` / `zoomBy` / `setInsets` / `wasDragged`） |
| `MarkerLayer` | 标记层。纯 props 驱动，不读全局状态 |
| `LocationMarker` | 单个标记。需要自己控制逐个渲染时用它 |
| `RouteLayer` | 路线层（标记之间的连线） |
| `MapControls` | 右侧按钮栈容器。样式与布局通用，按钮内容由使用方给 |
| `createAMapAdapter` | 高德适配器占位（**尚未实现**，见下方「接高德」） |

### 基元

`HexBadge`（六边形状态标）、`HexStar`、`IconButton`、`icons`（全部图标）。

### 工具

| 导出 | 说明 |
| --- | --- |
| `EASE` / `EASE_IN` / `T` / `MAP_MS` | 动效曲线与时长常量 |
| `slide` / `stagger` / `tween` / `clamp` / `lerp` | 动效与数值工具 |
| `useAnimatedNumber` | 数字滚动 |
| `prefersReducedMotion` | 减弱动效判断 |
| `useLayout` / `slideSides` | 布局档位（`desktop` / `stack` / `landscape`）与面板滑入方向 |
| `createProjector` / `roundGeo` | 经纬度 ↔ 世界像素 |
| `createRng` / `range` / `chance` / `pick` | 确定性随机（生成底图装饰用） |
| `fitScale` | 按视口算初始缩放 |

### 类型

`GeoPoint`、`WorldPoint`、`Projector`、`MarkerItem`、`MarkerState`、`MarkerVariant`、`RouteItem`、`FlyOptions`、`Insets`、`MapAdapter`、`Layout`、`LayoutMode`、`SlideFrom`。

---

## 数据契约：MarkerItem

只要能给出这几项，就能渲染出一个标记：

```ts
interface MarkerItem {
  id: string;
  name: string;                        // 显示在标签与聚焦卡上
  x: number; y: number;                // 世界像素坐标（projector 算出）
  geo: { lng: number; lat: number };   // 地理坐标，用于 flyTo
  state: 'done' | 'open' | 'locked';   // 只影响状态标配色
  renderArt: () => ReactNode;          // 卡片内容
  tag?: string;                        // 标签后缀，如 EX
  unknown?: boolean;                   // 紧凑形态下显示成问号卡
}
```

`renderArt` 传 `ReactNode` 而不是图片地址，是为了让使用方自由决定画什么：演示工程传自绘 SVG，网页项目传海报缩略图。

**状态语义由使用方决定**，本包只给三档配色（亮蓝 / 浅灰白 / 中灰）。需要更多档位时用 `stateColors` 覆盖配色表：

```tsx
<MarkerLayer items={items} variant="labeled" stateColors={{
  done: ['#5fd0f7', '#1c8fd0'],
  open: ['#fbfcfd', '#c3c9d0'],
  locked: ['#8d96a0', '#5c646d'],
}} />
```

---

## 标记几何（照录屏实测）

以 1920 宽为基准，卡片边长 `S ≈ 95px`：

| 部件 | 位置 |
| --- | --- |
| 锚点 | 橙色同心圆环，钉在地理坐标上，是整个标记的定位原点 |
| 尖角 | 标签底边水平居中的向下三角，**尖端落在锚点中心** |
| 标签 | 深色仿对话框，水平居中于锚点；左边缘比卡片外露约 `0.08S`，底边比卡片低约 `0.06S` |
| 卡片 | **正方形**美术卡，压在标签之上 |
| 状态标 | 六边形，中心在卡片底边的中点 |

**形态**：

- `labeled` —— 卡片 + 标签 + 状态标
- `compact` —— 只有正方形卡片 + 向下尖角
- 聚焦 —— `labeled` + `selected`：卡片放大成预览卡（正方形），名称移入卡片底部，状态标底边压在名称条上沿，尖角整块变白
- 问号 —— `compact` + `unknown`：尚未探明

**缩放分级**：地图 `scale` 低于 `detailScale`（默认 0.8）时，`MapCanvas` 给世界层写 `data-detail="low"`，CSS 自动把标记退化成「卡片 + 尖角」，隐藏文字与状态标，避免缩小后文字互相覆盖。跨阈值时才写 DOM，不触发重渲染。

**屏幕尺寸恒定**：标记反向抵消地图缩放（`markerInvExp = 1`），无论地图放大多少倍，标记在屏幕上的大小不变。

---

## 主题定制

改 `tokens.css` 里的 CSS 变量即可，不用改组件。常用的：

```css
:root {
  --bg-0: /* 页面底色 */;
  --text-1: /* 主文字 */;
  --accent-orange: /* 锚点与强调色 */;
}
```

完整变量表见 [`src/styles/tokens.css`](./src/styles/tokens.css)。

---

## 接高德地图

`MapCanvas` 对外只暴露 `MapAdapter` 接口，视图层不认具体底图。**目前只有自绘底图实现**，高德适配器 `createAMapAdapter()` 是占位，调用会抛错。

接入时的改动面：

1. 实现 `createAMapAdapter()`，返回满足 `MapAdapter` 的对象。
2. 把 `projector` 换成高德 SDK 的 `lngLatToContainer`（坐标系为 GCJ-02，本包的 `GeoPoint` 默认就按 GCJ-02 理解）。
3. 标记层与路线层不用改——它们只吃世界像素坐标。

方案细节见 [`docs/02-高德接入与站点集成方案.md`](../../docs/02-高德接入与站点集成方案.md)。

---

## 已知限制

- **美术是代码绘制的占位图**，未使用游戏原始素材。演示工程里的地点图是程序化 SVG。
- **底图是虚构城市**，程序化生成，不是真实地理数据。
- **高德未接入**，适配器为占位。
- **无后端**，演示工程的数据来自 `apps/demo/src/data/*.json`。
- 依赖 Tailwind CSS 3，使用方需自行配置。

---

## 许可

本包为 **GNU AGPL v3.0**（`AGPL-3.0-only`），全文见仓库根目录 [`LICENSE`](../../LICENSE)。

依赖的第三方库全部为 MIT / OFL，与 AGPL 兼容：React、framer-motion、Tailwind CSS、Vite、Zustand、思源黑体/宋体（`@fontsource`，SIL OFL 1.1）。

### 题材版权提醒

演示工程 `apps/demo/src/data/*.json` 里的地名、关卡名、角色名沿用《明日方舟》叙拉古活动的原作内容，**仅供本地学习演示**。若要公开发布，请先替换成自己的题材数据，或移除 `apps/demo`。

界面结构与视觉语言（斜切、六边形、标记几何）参考了 [@yunyoujun/ak-ui](https://github.com/YunYouJun/ak-ui)（MIT）的设计 token 与交互模式，未复制其代码。
