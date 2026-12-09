import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAppStore } from '../../store/useAppStore';
import { useLayout } from '@il-siracusano/ui';
import { T } from '@il-siracusano/ui';
import { BoxIcon } from '@il-siracusano/ui';
import type { StoryItem } from '../../types';

/**
 * 剧情层左下角：角色头像 + 圆形物品按钮（蓝色环）。
 * 点击物品按钮展开已收集的线索；点面板以外或再点一次收起。
 */
export function StoryFooter({ items }: { items: StoryItem[] }) {
  const layout = useLayout();
  const done = useAppStore((s) => s.doneItemIds);
  const [open, setOpen] = useState(false);

  const collected = items.filter((i) => i.kind === 'branch' && done.includes(i.id));

  return (
    <div className="pane-corner pane-corner--after-list pointer-events-none flex items-end gap-3">
      {/* 角色头像 */}
      <div
        className="pointer-events-auto grid h-14 w-14 place-items-center rounded-full border-2 border-white/30 bg-accent-red text-sm font-medium text-white shadow-lg"
        title="你"
        aria-label="当前角色：你"
      >
        你
      </div>

      {/* 物品按钮 */}
      <div className="pointer-events-auto relative">
        <AnimatePresence>
          {open && (
            <>
              {/* 点空白处收起 */}
              <button
                type="button"
                aria-label="收起线索"
                onClick={() => setOpen(false)}
                className="fixed inset-0 z-0 cursor-default"
              />
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={T.base}
                className="absolute bottom-16 left-0 z-10 w-60 border border-white/15 bg-[rgba(8,10,13,0.95)] p-3"
              >
                <div className="text-xs tracking-widest text-ink-3">已收集线索</div>
                {collected.length === 0 ? (
                  <p className="mt-2 text-xs text-ink-3">还没有线索。选一个分支前往吧。</p>
                ) : (
                  <ul className="mt-2 space-y-1.5">
                    {collected.map((item) => (
                      <li key={item.id} className="text-xs leading-relaxed text-ink-2">
                        · {item.text.replace('选择前往 ', '')}
                      </li>
                    ))}
                  </ul>
                )}
              </motion.div>
            </>
          )}
        </AnimatePresence>

        <motion.button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={`物品：已收集 ${collected.length} 条线索`}
          title="物品"
          whileHover={layout.coarse ? undefined : { scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          transition={T.fast}
          className="focus-ring relative grid h-14 w-14 place-items-center rounded-full border-2 border-accent-blue bg-[rgba(10,12,15,0.9)] text-ink-1 shadow-lg"
        >
          <BoxIcon className="h-6 w-6" />
          {collected.length > 0 && (
            <motion.span
              key={collected.length}
              initial={{ scale: 0.5 }}
              animate={{ scale: 1 }}
              transition={T.slow}
              className="absolute -top-1 -right-1 grid h-5 w-5 place-items-center rounded-full bg-accent-blue font-serif text-[11px] leading-none text-white"
            >
              {collected.length}
            </motion.span>
          )}
        </motion.button>
      </div>
    </div>
  );
}
