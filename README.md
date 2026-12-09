# IL Siracusano UI

《明日方舟》「叙拉古人」活动界面的 React 复刻：城市地图探索、关卡列表、剧情探索与干员界面。
全部美术为代码绘制（SVG + CSS），不包含任何游戏原始素材。

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL_v3-blue.svg)](./LICENSE)

---

## 这是什么

从一段 142.8 秒的游戏内录屏出发，逐帧拆解后用前端技术复刻的一套活动界面。
仓库里有三件事值得看：

1. **可复用的 UI 组件包** —— [`packages/ui`](./packages/ui)，与题材无关的地图容器、标记、路线、按钮栈与设计 token，可以被别的项目引用。
2. **可运行的复刻演示** —— [`apps/demo`](./apps/demo)，四种视图模式、地图 pan/zoom、标记几何、面板动效、三档响应式布局。
3. **完整的分析文档** —— [`docs/01-视频分析与工程计划.md`](./docs/01-视频分析与工程计划.md) 记录了从录屏里量出来的配色、排版、切换节奏与标记几何，以及每一轮实现和修掉的真实问题。

想复用这套界面，**建议先读 `docs/01` 的第二节（视觉语言）和第三节（切换节奏）**，那里是所有数值的来源；
再读 [`packages/ui/README.md`](./packages/ui/README.md)，那里是接入方式。

## 仓库结构

npm workspaces 单体仓库：

```
packages/
  ui/                          @il-siracusano/ui —— 通用 UI 组件包（题材无关，可被外部引用）
    src/
      types.ts                 公开类型（MarkerItem / MapAdapter / Layout …）
      index.ts                 包入口
      components/map/          MapCanvas、MarkerLayer、LocationMarker、RouteLayer、MapControls
      components/ui/           HexBadge、HexStar、IconButton、icons
      lib/                     anim / viewport / geo / world / rng / map/adapter
      styles/                  tokens.css（设计变量）、ui.css（通用样式）
    README.md                  接入文档：安装、必配项、导出清单、标记几何、主题定制
apps/
  demo/                        复刻演示工程（使用 packages/ui）
    src/
      App.tsx                  四种模式、面板编排、地图导演、闪白与退场
      types.ts                 题材类型（LocationNode / Stage / Operator / Chapter …）
      store/useAppStore.ts     视图状态机：mode / 章节 / 关卡 / 地点 / 浮层 / 历史栈
      lib/
        api.ts                 数据访问层：现在读 JSON，将来换 fetch 上层不用改
        geo.ts                 用包的 createProjector 包一层本工程的投影参数
        adapt.tsx              题材数据 → 包的通用接口（MarkerItem / RouteItem）
      data/                    全部文案与坐标，改题材只改这里
        nodes.json               13 个地点（GCJ-02 经纬度）+ 12 条路线
        chapters.json            3 个章节
        stages.json              13 个关卡
        story.json               6 条剧情线索 + 4 个对话场景
        operators.json           4 名干员
      components/
        map/                   底图、顶部导航、按钮栈内容（DemoMapControls）
        panels/                地点信息、关卡列表/详情/操作条、剧情面板
        overlays/              对话浮层、敌方情报、地图预览
        screens/OperatorScreen 干员界面
        ui/                    美术卡、理智计数等演示专属基元
      styles/index.css         面板骨架、导航、关卡层灰化、干员界面
docs/
  01-视频分析与工程计划.md      视频拆解 + 视觉规格 + 各轮实现记录
  02-高德接入与站点集成方案.md   接入真实底图的方案（未执行，接口已留好）
```

**为什么要拆成两层**：`packages/ui` 只认「界面长什么样」，`apps/demo` 持有「数据是什么题材」。
这样网页项目可以直接引用 UI 包，不用开一个永远合不回去的分支；修 UI 包的 bug，两边同时受益。

## 快速开始

需要 Node.js 18 以上（开发时用的是 22.23.4）。

```bash
npm install          # npm workspaces，会自动链接 packages/ui
npm run dev          # http://127.0.0.1:5173
npm run build        # tsc --noEmit && vite build
npm run preview      # 预览构建产物
```

改了前端代码后**请硬刷新**（Ctrl+Shift+R），否则可能看到旧缓存。

## 技术栈

| 层 | 选型 | 说明 |
| --- | --- | --- |
| 框架 | React 18 + TypeScript | |
| 构建 | Vite 6 | 关掉 4KB 以下资源内联，避免字体被塞成 base64 |
| 样式 | Tailwind CSS 3 + 自写 CSS 变量 | 配色与设计 token 集中在 `packages/ui/src/styles/tokens.css` |
| 动效 | framer-motion 11 | 时长与缓动统一从 `packages/ui/src/lib/anim.ts` 取 |
| 状态 | Zustand 5 | 视图状态机 + 历史栈（仅演示工程使用，UI 包不读全局状态） |
| 字体 | 思源黑体 / 思源宋体 | `@fontsource`，SIL OFL 1.1 |
| 设计基元 | `@yunyoujun/ak-ui` | MIT，只用它的 `--ak-*` token，不引组件样式 |

依赖许可全部是 MIT / OFL，与本仓库的 AGPL-3.0 兼容。

## 四个视图模式

| 模式 | 内容 |
| --- | --- |
| `map` 地点层 | 城市插画地图上浏览地点；点标记进入聚焦态（预览卡 + 左下说明） |
| `stages` 关卡层 | 左侧关卡列表 + 右侧关卡详情 + 底部操作条，地图联动 |
| `story` 剧情层 | 左侧线索/分支列表 + 对话浮层 |
| `operators` 干员 | 立绘 + 信息卡 + 横向头像列表 |

活动主界面（标题页）按需求未做。

## 复用时最常改的四个地方

**换题材 / 换文案**：只改 `apps/demo/src/data/*.json`。组件与动效不依赖具体文案。
数据文件目前沿用原作题材，替换后界面即成为你自己的内容。

**换配色**：`packages/ui/src/styles/tokens.css`。基底、强调色、地图色板、字体、动效时长都在这一个文件里。

**调动效节奏**：`packages/ui/src/lib/anim.ts`。组件里不写裸的 `{ duration, ease }`，改这里的 `T` / `MAP_MS` 全片生效。

**换底图**：`packages/ui/src/lib/map/adapter.ts`。视图层只认 `MapAdapter` 接口（`flyTo` / `reset` / `zoomBy` / `wasDragged` / `setInsets`），
不认具体底图。现在是自绘 SVG 底图 + 自写 pan/zoom；`createAMapAdapter()` 是占位。数据只存 GCJ-02 经纬度，换底图不用改数据文件。

## 几个实现要点

- **标记几何**（按录屏逐像素测量）：卡片严格正方形并压在标签上；标签左边缘比卡片外露约 `0.08S`，底边更低，形成托举；
  状态六边形中心位于卡片底边中点；尖角在标签底边水平居中，尖端落在锚点中心。
- **标记屏幕尺寸恒定**：`MARKER_INV_EXP = 1` 完全抵消地图缩放，录屏里不同缩放下标记大小一致。
- **细节分级**：地图 `scale < 0.8`（`DETAIL_SCALE`）时标记退化为「卡片 + 尖角」，隐藏文字与状态标，避免缩小后标签互相遮挡。
- **三档布局**：根元素挂 `data-layout`，面板位置全部由 CSS 决定，组件里不写断点；
  `MapDirector` 读 CSS 变量算地图让出的边距，面板展开时地图自动把内容居中到剩余区域。
- **动效与 reduced-motion**：自写 rAF 补间（地图）自己判断 `prefers-reduced-motion`，直接跳到终点。
- **UI 包零全局状态**：标记、路线、按钮栈全部纯 props 驱动，选中、悬停、变暗都由使用方传进来。

## 已知限制

- **美术全部是代码绘制的占位图**，不是游戏原始素材。想接近原作观感需要自己替换 `apps/demo/src/components/ui/` 下的绘制逻辑或改用图片。
- **底图是程序化生成的虚构城市**，不是真实地理数据。
- **高德地图与线上站点未接入**，只留好接口；方案见 `docs/02`。
- **无后端**：演示工程的数据来自本地 JSON。
- **UI 包只导出源码**，不预构建 `dist`；使用方需能编译 TSX，并把包路径加进 Tailwind 的 `content`。

## 许可

本仓库源码以 **GNU Affero General Public License v3.0** 发布，全文见 [`LICENSE`](./LICENSE)。

**AGPL 的核心含义**：你可以自由使用、修改、分发本项目；但如果你把修改后的版本部署为网络服务供他人使用，
就必须以同样的 AGPL-3.0 协议公开你的完整修改源码。闭源商用或闭源 SaaS 部署不被允许。

第三方依赖各自保留原有许可（React、Vite、Tailwind、framer-motion、Zustand、ak-ui 为 MIT；思源字体为 SIL OFL 1.1）。

## 关于题材与素材的说明

本项目是为学习界面工程实现而做的复刻，界面结构、动效节奏、标记几何取自对录屏的分析。

- **仓库内不含任何游戏原始美术、音频或立绘素材** —— 地图、徽记、图标全部由代码绘制，字体使用开源 OFL 字体。
- **文案沿用原作题材**（地名、关卡名、角色名），集中存放在 `apps/demo/src/data/*.json`，便于整体替换。
- 《明日方舟》及其内容的著作权归上海鹰角网络科技有限公司所有。**公开发布或商用存在版权风险**，
  若要公开发布，建议先把自己的题材与文案替换进 `apps/demo/src/data/`，或移除 `apps/demo` 只保留 `packages/ui`。

参考工程只借鉴了结构与交互模式，未复制代码，详见 `docs/01` 第十节。
