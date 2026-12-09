/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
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
