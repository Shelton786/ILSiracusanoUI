import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
  build: {
    // 思源黑体/宋体按 unicode-range 拆成上百个小 woff2。
    // Vite 默认会把 4KB 以下的资源内联成 data URI，导致 CSS 里塞进 30 个 base64 字体（600KB+）。
    // 关掉内联后字体变成独立文件，按需加载、可长期缓存，CSS 体积大幅下降。
    assetsInlineLimit: 0,
  },
});
