import { AnimatePresence, motion } from 'framer-motion';
import { EASE, T } from '@il-siracusano/ui';
import { PinIcon } from '@il-siracusano/ui';
import type { LocationNode } from '../../types';

/**
 * 地点说明面板。
 * 聚焦某个地点时从左下角滑入（对齐录屏：菱形定位针 + 地点名 + 说明）。
 *
 * 面板外壳只进出一次；切换地点时只换里面的内容（0.14s 交叉），
 * 避免「收起再展开」造成的 0.4s 空档。
 */
export function LocationInfo({ node, onClose }: { node: LocationNode; onClose: () => void }) {
  return (
    <motion.aside
      initial={{ opacity: 0, x: -28 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -28 }}
      transition={T.base}
      aria-live="polite"
      className="pane-corner pointer-events-auto flex max-w-[min(30rem,calc(100vw-2rem))] items-start gap-3 border-l-2 border-white/70 bg-[rgba(8,10,13,0.8)] py-3 pr-3 pl-3"
    >
      {/* 菱形定位针 */}
      <span className="mt-0.5 grid h-10 w-10 shrink-0 rotate-45 place-items-center border border-white/70 bg-[rgba(255,255,255,0.06)]">
        <PinIcon className="h-5 w-5 -rotate-45 text-ink-1" />
      </span>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={node.id}
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 6 }}
          transition={{ duration: 0.14, ease: EASE }}
          className="min-w-0"
        >
          <div className="flex items-baseline gap-2">
            <h2 className="truncate text-xl font-medium text-ink-1 sm:text-2xl">{node.name}</h2>
            <span className="shrink-0 font-serif text-xs tracking-wider text-ink-3">{node.code}</span>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{node.desc}</p>
        </motion.div>
      </AnimatePresence>

      <button
        type="button"
        onClick={onClose}
        aria-label="收起地点说明"
        title="收起（Esc）"
        className="focus-ring -mt-1 -mr-1 grid h-8 w-8 shrink-0 place-items-center text-ink-3 transition-colors hover:text-white"
      >
        <span className="text-lg leading-none">×</span>
      </button>
    </motion.aside>
  );
}
