import { motion } from 'framer-motion';
import { useAppStore } from '../../store/useAppStore';
import { slideSides, useLayout } from '@il-siracusano/ui';
import { EASE, T, slide, stagger } from '@il-siracusano/ui';
import { CheckIcon, DiamondIcon, StepDownIcon } from '@il-siracusano/ui';
import type { StoryItem } from '../../types';

/**
 * 剧情探索的左侧线索面板（对齐录屏）：
 *   普通线索 = 圆形对勾图标 + 文案
 *   分支项   = 橙色菱形图标 + 「选择前往 XX」+ 右侧对勾（完成后出现 DONE 标签）
 *   条目之间用 ▼ 连接，表达推进顺序。
 *
 * 推进规则：前一个分支完成后，后面的条目才可点（未解锁的分支置灰）。
 */
export function StoryPanel({
  items,
  onPick,
}: {
  items: StoryItem[];
  onPick: (item: StoryItem) => void;
}) {
  const layout = useLayout();
  const done = useAppStore((s) => s.doneItemIds);
  const setHover = useAppStore((s) => s.setHover);

  /** 分支是否已完成 */
  const isDone = (item: StoryItem) => done.includes(item.id);

  /** 条目是否已解锁：它之前的所有分支都已完成 */
  const isUnlocked = (index: number) =>
    items.slice(0, index).every((it) => it.kind === 'clue' || isDone(it));

  const motion$ = slide(slideSides(layout).list);

  return (
    <motion.aside
      initial={motion$.initial}
      animate={motion$.animate}
      exit={motion$.exit}
      transition={motion$.transition}
      aria-label="线索与分支"
      className="pattern-hatch pane-list"
    >
      <header className="flex shrink-0 items-baseline justify-between border-b border-white/10 px-4 py-3">
        <span className="font-serif text-xs tracking-[0.2em] text-ink-2">INQUIRY</span>
        <span className="font-serif text-xs tracking-wider text-ink-3 tabular-nums">
          {items.filter((i) => i.kind === 'branch' && isDone(i)).length}/
          {items.filter((i) => i.kind === 'branch').length} DONE
        </span>
      </header>

      <ol className="pane-list-scroll thin-scroll flex-1 overflow-y-auto px-4 py-4">
        {items.map((item, i) => {
          const unlocked = isUnlocked(i);
          const finished = isDone(item);
          const isBranch = item.kind === 'branch';
          const last = i === items.length - 1;

          return (
            <motion.li
              key={item.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={stagger(i, 0.04, 0.04)}
            >
              {isBranch ? (
                <button
                  type="button"
                  disabled={!unlocked}
                  onClick={() => onPick(item)}
                  onPointerEnter={() => item.targetNodeId && setHover(item.targetNodeId)}
                  onPointerLeave={() => setHover(null)}
                  className={`focus-ring group flex w-full items-start gap-3 border px-3 py-2.5 text-left transition-colors ${
                    !unlocked
                      ? 'cursor-not-allowed border-white/10 bg-[rgba(20,24,29,0.5)] opacity-45'
                      : finished
                        ? 'border-accent-orange bg-[rgba(20,24,29,0.85)] opacity-80'
                        : 'border-accent-orange bg-[rgba(20,24,29,0.9)] hover:bg-[rgba(32,37,44,0.95)]'
                  }`}
                >
                  <DiamondIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent-orange" />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      {finished && (
                        <motion.span
                          initial={{ opacity: 0, scale: 0.6 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={T.slow}
                          className="bg-accent-orange px-1.5 py-px font-serif text-[10px] leading-none font-bold tracking-wider text-bg-0"
                        >
                          DONE
                        </motion.span>
                      )}
                      <span className="truncate text-sm text-ink-1">{item.text}</span>
                    </span>
                  </span>
                  {finished && (
                    <motion.span
                      initial={{ scale: 0.4, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.24, delay: 0.06, ease: EASE }}
                      className="mt-0.5 shrink-0 text-accent-orange"
                    >
                      <CheckIcon className="h-4 w-4" />
                    </motion.span>
                  )}
                </button>
              ) : (
                <div className="flex items-start gap-3 px-1 py-1.5">
                  <span
                    className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border transition-colors ${
                      finished || unlocked
                        ? 'border-white/70 bg-white/10 text-ink-1'
                        : 'border-white/25 text-ink-3'
                    }`}
                  >
                    <CheckIcon className="h-3 w-3" />
                  </span>
                  <p className="text-sm leading-relaxed text-ink-2">{item.text}</p>
                </div>
              )}

              {!last && (
                <div className="flex justify-center py-1.5 text-ink-3" aria-hidden="true">
                  <StepDownIcon className="h-4 w-4" />
                </div>
              )}
            </motion.li>
          );
        })}
      </ol>
    </motion.aside>
  );
}
