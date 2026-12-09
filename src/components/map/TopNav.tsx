import { motion } from 'framer-motion';
import { useMapApi } from './MapCanvas';
import { useAppStore } from '../../store/useAppStore';
import { useLayout } from '../../lib/viewport';
import { EASE, T } from '../../lib/anim';
import { BackIcon, HomeIcon } from '../ui/icons';
import type { ViewMode } from '../../types';

/** 模式切换项。视频里模式切换来自其它入口，这里补一个显式入口（快捷键 1–4）。 */
const TABS: { mode: ViewMode; label: string; hint: string }[] = [
  { mode: 'map', label: '探索', hint: '地点层：自由浏览城市（快捷键 1）' },
  { mode: 'stages', label: '关卡', hint: '关卡层：列表 + 详情（快捷键 2）' },
  { mode: 'story', label: '剧情', hint: '剧情层：线索与分支（快捷键 3）' },
  { mode: 'operators', label: '干员', hint: '干员界面（快捷键 4）' },
];

/**
 * 左上角导航：返回（按视图栈回退）+ 主页 + 模式切换。
 *
 * 宽度 < 640 时模式切换折到第二行，给右上角的理智计数让位；
 * 触屏没有 hover，所以放大/回弹只保留按下的那一下。
 */
export function TopNav() {
  const api = useMapApi();
  const { coarse } = useLayout();
  const mode = useAppStore((s) => s.mode);
  const canBack = useAppStore((s) => s.history.length > 0);
  const back = useAppStore((s) => s.back);
  const setMode = useAppStore((s) => s.setMode);
  const selectNode = useAppStore((s) => s.selectNode);

  const goHome = () => {
    selectNode(null);
    api.reset();
  };

  const hover = coarse ? undefined : { scale: 1.05 };

  return (
    <nav
      aria-label="导航"
      className="pointer-events-none absolute top-3 left-3 z-30 flex flex-wrap items-center gap-1 sm:top-4 sm:left-4 max-sm:right-3"
    >
      <motion.button
        type="button"
        disabled={!canBack}
        onClick={back}
        aria-label={canBack ? '返回上一个视图' : '返回（当前是第一个视图）'}
        title={canBack ? '返回上一个视图' : '返回（当前是第一个视图）'}
        whileHover={canBack ? hover : undefined}
        whileTap={canBack ? { scale: 0.95 } : undefined}
        transition={T.fast}
        className={`grid h-11 w-11 place-items-center bg-[rgba(10,12,15,0.78)] ${
          canBack ? 'focus-ring text-ink-1 hover:text-white' : 'cursor-default text-ink-3'
        }`}
      >
        <BackIcon className="h-5 w-5" />
      </motion.button>

      <span className="h-6 w-px bg-white/15" />

      <motion.button
        type="button"
        aria-label="主页：回到初始视角"
        title="主页：回到初始视角"
        onClick={goHome}
        whileHover={hover}
        whileTap={{ scale: 0.95 }}
        transition={T.fast}
        className="focus-ring grid h-11 w-11 place-items-center bg-[rgba(10,12,15,0.78)] text-ink-1 hover:text-white"
      >
        <HomeIcon className="h-5 w-5" />
      </motion.button>

      {/* 模式切换（窄屏折到第二行） */}
      <div
        role="tablist"
        aria-label="探索模式"
        className="pointer-events-auto ml-2 flex items-center bg-[rgba(10,12,15,0.78)] max-sm:order-3 max-sm:ml-0 max-sm:w-full"
      >
        {TABS.map((tab) => {
          const active = mode === tab.mode;
          return (
            <button
              key={tab.mode}
              type="button"
              role="tab"
              aria-selected={active}
              title={tab.hint}
              onClick={() => setMode(tab.mode)}
              className={`focus-ring relative flex-1 px-3 py-2.5 text-xs tracking-widest transition-colors sm:flex-none sm:px-4 sm:text-sm ${
                active ? 'text-white' : 'text-ink-3 hover:text-ink-1'
              }`}
            >
              {tab.label}
              {active && (
                <motion.span
                  layoutId="mode-underline"
                  transition={{ duration: 0.18, ease: EASE }}
                  className="absolute inset-x-2 bottom-1 h-0.5 bg-accent-red"
                />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
