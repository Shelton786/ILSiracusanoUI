import { motion } from 'framer-motion';
import { useRef, type KeyboardEvent } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { slideSides, useLayout } from '@il-siracusano/ui';
import { EASE, slide, stagger } from '@il-siracusano/ui';
import { ActionIcon, BookIcon, TripleArrowIcon } from '@il-siracusano/ui';
import type { Chapter, Stage, StageType } from '../../types';

const TYPE_LABEL: Record<StageType, string> = {
  pre: '行动前',
  post: '行动后',
  interlude: '幕间',
};

/**
 * 左侧关卡列表面板（对齐录屏：半透明黑底 + 斜纹，底部是章节切换入口）。
 *
 * 列表项 = 圆形徽章 + 编号 + 类型标签 + 关卡名；
 * 选中项 = 浅色高亮底 + 右侧 ▶▶▶。
 * 切换节奏：面板自左滑入 0.18s，列表项错峰 0.03s。
 *
 * 位置由 CSS 的 .pane-list 骨架按 data-layout 决定；
 * 堆叠布局下列表变成顶部横向条带（.pane-list-rows）。
 */
export function StageListPanel({
  chapters,
  stages,
}: {
  chapters: Chapter[];
  stages: Stage[];
}) {
  const layout = useLayout();
  const chapterId = useAppStore((s) => s.chapterId);
  const stageId = useAppStore((s) => s.stageId);
  const setChapter = useAppStore((s) => s.setChapter);
  const setStage = useAppStore((s) => s.setStage);
  const setHover = useAppStore((s) => s.setHover);
  const listRef = useRef<HTMLUListElement>(null);

  const chapter = chapters.find((c) => c.id === chapterId) ?? chapters[0];
  if (!chapter) return null;

  const list = chapter.stageIds
    .map((id) => stages.find((s) => s.id === id))
    .filter((s): s is Stage => Boolean(s));

  const index = chapters.findIndex((c) => c.id === chapter.id);
  const step = (delta: number) => {
    const next = chapters[(index + delta + chapters.length) % chapters.length];
    setChapter(next.id);
  };

  /** listbox 的键盘行为：上下（堆叠布局下左右）切换关卡，并把焦点跟过去 */
  const onListKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    const delta =
      e.key === 'ArrowDown' || e.key === 'ArrowRight'
        ? 1
        : e.key === 'ArrowUp' || e.key === 'ArrowLeft'
          ? -1
          : 0;
    if (delta === 0) return;
    e.preventDefault();
    const i = list.findIndex((s) => s.id === stageId);
    const next = list[Math.min(list.length - 1, Math.max(0, i + delta))];
    if (!next) return;
    setStage(next.id);
    listRef.current?.querySelector<HTMLElement>(`[data-stage="${next.id}"]`)?.focus();
  };

  const motion$ = slide(slideSides(layout).list);

  return (
    <motion.aside
      initial={motion$.initial}
      animate={motion$.animate}
      exit={motion$.exit}
      transition={motion$.transition}
      aria-label="关卡列表"
      className="pattern-hatch pane-list"
    >
      {/* 头部（窄屏没有纵向空间，隐藏） */}
      <header className="flex shrink-0 items-baseline justify-between border-b border-white/10 px-4 py-3 max-lg:hidden">
        <span className="font-serif text-xs tracking-[0.2em] text-ink-2">OPERATIONS</span>
        <span className="font-serif text-xs tracking-wider text-ink-3 tabular-nums">
          {list.length} / {stages.length}
        </span>
      </header>

      {/* 列表 */}
      <ul
        ref={listRef}
        role="listbox"
        aria-label={`${chapter.name} 的关卡`}
        onKeyDown={onListKeyDown}
        className="pane-list-rows thin-scroll flex-1 overflow-y-auto"
      >
        {list.map((stage, i) => (
          <motion.li
            key={stage.id}
            initial={{ opacity: 0, x: -14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={stagger(i)}
          >
            <button
              type="button"
              role="option"
              data-stage={stage.id}
              aria-selected={stage.id === stageId}
              onClick={() => setStage(stage.id)}
              onPointerEnter={() => setHover(stage.nodeId)}
              onPointerLeave={() => setHover(null)}
              className={`focus-ring group relative flex w-full items-center gap-3 px-4 py-3 text-left transition-colors ${
                stage.id === stageId ? 'bg-white/12' : 'hover:bg-white/6'
              }`}
            >
              {/*
                选中指示：左侧红条，逐项从中间展开。
                这里不能用 layoutId 做"红条滑动"：面板在 AnimatePresence 里，
                共享布局元素一旦移动过，退场就会卡在 opacity 0 不卸载（实测复现）。
              */}
              {stage.id === stageId && (
                <motion.span
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ duration: 0.15, ease: EASE }}
                  className="absolute inset-y-0 left-0 w-0.5 origin-center bg-accent-red"
                />
              )}

              {/* 圆形徽章 */}
              <span
                className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border transition-colors ${
                  stage.id === stageId
                    ? 'border-white bg-white text-bg-0'
                    : 'border-white/30 bg-[rgba(20,24,29,0.9)] text-ink-2 group-hover:border-white/60'
                }`}
              >
                {stage.type === 'interlude' ? (
                  <BookIcon className="h-4 w-4" />
                ) : (
                  <ActionIcon className="h-4 w-4" />
                )}
              </span>

              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className="font-serif text-xs tracking-wider text-ink-2">{stage.code}</span>
                  <span className="border border-white/20 px-1.5 py-px text-[11px] leading-none text-ink-3">
                    {TYPE_LABEL[stage.type]}
                  </span>
                </span>
                <span className="mt-1 block truncate text-[15px] leading-snug text-ink-1">
                  {stage.name}
                </span>
              </span>

              {stage.id === stageId && (
                <TripleArrowIcon className="h-3 w-5 shrink-0 text-accent-red" />
              )}
            </button>
          </motion.li>
        ))}
      </ul>

      {/* 章节切换入口 */}
      <footer className="shrink-0 border-t border-white/10 bg-[rgba(8,10,13,0.9)] px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/40 font-serif text-[11px] tracking-tight text-ink-1">
            {chapter.code}
          </span>
          <div className="min-w-0 flex-1">
            <div className="truncate text-lg leading-tight font-medium text-ink-1">
              {chapter.name}
            </div>
            <div className="mt-0.5 truncate font-serif text-[11px] tracking-wide text-ink-3 italic">
              {chapter.nameIt}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="上一章"
              title="上一章"
              className="focus-ring grid h-9 w-9 place-items-center text-ink-2 transition-colors hover:bg-white/10 hover:text-white"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="下一章"
              title="下一章"
              className="focus-ring grid h-9 w-9 place-items-center text-ink-2 transition-colors hover:bg-white/10 hover:text-white"
            >
              ›
            </button>
          </div>
        </div>
      </footer>
    </motion.aside>
  );
}
