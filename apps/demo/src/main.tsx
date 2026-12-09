import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

// 字体：思源黑体 / 思源宋体（SIL OFL 1.1，可免费商用与嵌入）
import '@fontsource/noto-sans-sc/400.css';
import '@fontsource/noto-sans-sc/500.css';
import '@fontsource/noto-sans-sc/700.css';
import '@fontsource/noto-serif-sc/400.css';
import '@fontsource/noto-serif-sc/600.css';

// 设计基元 token：ak-ui（MIT，@yunyoujun/ak-ui）。只引入 --ak-* 变量，不引入它的组件样式，
// 避免与本项目按录屏取样的配色冲突。
import '@yunyoujun/ak-ui/tokens.css';

import './styles/index.css';

// UI 包的通用样式（按钮栈、装饰母题、标记几何、滚动条、触屏、减弱动效）。
// 必须在本工程的 index.css 之后：两者都是不分层 CSS，后引入的优先级更高，
// 而标记几何不能被面板骨架里的规则盖掉。
import '@il-siracusano/ui/ui.css';

import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
