/** @type {import('tailwindcss').Config} */
export default {
  // content 必须包含 UI 包的源码：包里的组件用了 Tailwind 类名，
  // 不扫到的话这些类不会生成，标记与按钮的布局会塌掉。
  // 这里用 workspaces 的相对路径；外部项目用 submodule + file: 接入时，
  // 要改成指向 vendor 目录的路径（见 packages/ui/README.md）。
  content: [
    './index.html',
    './src/**/*.{ts,tsx}',
    '../../packages/ui/src/**/*.{ts,tsx}',
  ],
  // hover: 只在真正支持悬停的设备上生效 —— 触屏上不会因为上一次点击留下"粘住"的 hover 态
  future: {
    hoverOnlyWhenSupported: true,
  },
  theme: {
    extend: {
      colors: {
        bg: {
          0: 'var(--bg-0)',
          1: 'var(--bg-1)',
          2: 'var(--bg-2)',
        },
        ink: {
          1: 'var(--text-1)',
          2: 'var(--text-2)',
          3: 'var(--text-3)',
        },
        accent: {
          red: 'var(--accent-red)',
          'red-deep': 'var(--accent-red-deep)',
          blue: 'var(--accent-blue)',
          'blue-deep': 'var(--accent-blue-deep)',
          orange: 'var(--accent-orange)',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)'],
        serif: ['var(--font-serif)'],
      },
    },
  },
  plugins: [],
};
