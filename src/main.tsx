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
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
