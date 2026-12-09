import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { EASE, T } from '@il-siracusano/ui';
import { Portrait } from '../ui/Portrait';
import { DiamondIcon } from '@il-siracusano/ui';
import type { Operator } from '../../types';

/**
 * 干员选择界面（对齐录屏）：
 *   左区  深色底 + 立绘，底部 COMPLETED 水印
 *   中缝  竖排巨大衬线字 ARKNIGHTS，横跨左右两区
 *   右区  浅灰信息卡：英文名（衬线大写）+ 中文名（暗红）+ 两段说明
 *   底部  横向头像列表，选中项红框 + 红色泼溅；带 END 标签的表示已看完
 *   右上  圆形图标 + 数字
 *
 * 动效：进入时立绘由略大归位（0.2s）；切换时旧立绘淡出 → 背景色变化 → 新立绘淡入（合计约 0.3s）。
 * 布局：堆叠（竖屏手机）把右侧信息卡换成左下角的紧凑信息块；横屏矮屏保留信息卡但收窄。
 * 键盘：← → 切换干员。
 */
export function OperatorScreen({ operators }: { operators: Operator[] }) {
  const [activeId, setActiveId] = useState(operators[0]?.id ?? '');
  const active = operators.find((o) => o.id === activeId) ?? operators[0];

  // ← → 切换
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const i = operators.findIndex((o) => o.id === activeId);
      if (i < 0) return;
      const next = operators[(i + (e.key === 'ArrowRight' ? 1 : -1) + operators.length) % operators.length];
      setActiveId(next.id);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeId, operators]);

  if (!active) return null;

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={T.base}
      aria-label="干员选择"
      className="pointer-events-auto absolute inset-0 z-20 flex overflow-hidden bg-bg-0"
    >
      {/* 左区：立绘 */}
      <div
        className="relative flex-1 overflow-hidden transition-colors duration-300"
        style={{
          background: `linear-gradient(155deg, ${active.tint}33 0%, #0b0d10 62%, #0b0d10 100%)`,
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: EASE }}
            className="absolute inset-0 grid place-items-center pb-24"
          >
            <Portrait
              kind={active.portrait}
              tint={active.tint}
              label={`${active.nameZh} 立绘（程序化剪影）`}
              className="h-full max-h-[82vh] w-auto"
            />
          </motion.div>
        </AnimatePresence>

        {/* 底部水印（只有桌面端有空间） */}
        <div aria-hidden="true" className="op-watermark pointer-events-none select-none">
          COMPLETED
        </div>

        {/* 中缝：竖排巨大衬线字，骑在左右两区的交界上（difference 混合，两侧都能看见） */}
        <div aria-hidden="true" className="op-seam pointer-events-none select-none">
          <span className="font-serif leading-none tracking-[0.06em] text-white mix-blend-difference opacity-25 [writing-mode:vertical-rl]">
            ARKNIGHTS
          </span>
        </div>

        {/* 堆叠布局：信息卡改为左下角的紧凑信息块 */}
        <div className="op-compact absolute right-4 bottom-32 left-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={T.base}
              className="border-l-2 border-accent-red bg-[rgba(8,10,13,0.82)] p-3"
            >
              <div className="font-serif text-2xl leading-none tracking-tight text-ink-1 uppercase">
                {active.nameEn}
              </div>
              <div className="mt-1 text-sm font-medium text-accent-red">{active.nameZh}</div>
              <p className="mt-2 text-xs leading-relaxed text-ink-2">{active.desc[0]}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* 右区：浅灰信息卡 */}
      <div className="op-card relative shrink-0 flex-col justify-center bg-[#e6e8ea] text-[#1b1d1f]">
        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={T.base}
          >
            <div className="font-serif text-5xl leading-none tracking-tight uppercase">
              {active.nameEn}
            </div>
            <div className="mt-3 text-2xl font-medium text-[#8f0f22]">{active.nameZh}</div>
            <div className="mt-6 h-px w-16 bg-[#1b1d1f]/30" />
            <p className="mt-6 text-sm leading-relaxed text-[#33383e]">{active.desc[0]}</p>
            <p className="mt-3 text-sm leading-relaxed text-[#33383e]">{active.desc[1]}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* 右上：圆形图标 + 数字 */}
      <div className="pointer-events-none absolute top-4 right-4 z-10 flex items-center gap-2 bg-[rgba(10,12,15,0.6)] px-3 py-2">
        <span className="grid h-7 w-7 place-items-center rounded-full border border-white/40 text-accent-orange">
          <DiamondIcon className="h-3.5 w-3.5" />
        </span>
        <motion.span
          key={active.badge}
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={T.fast}
          className="font-serif text-sm tracking-wider text-ink-1 tabular-nums"
        >
          {active.badge}
        </motion.span>
      </div>

      {/* 底部：横向头像列表 */}
      <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/80 via-black/45 to-transparent px-6 pt-10 pb-5 max-lg:px-4 max-lg:pt-8 max-lg:pb-4">
        <div
          role="listbox"
          aria-label="干员列表"
          className="thin-scroll flex items-end gap-4 overflow-x-auto max-lg:gap-3"
        >
          {operators.map((op) => {
            const selected = op.id === active.id;
            return (
              <div key={op.id} className="relative shrink-0">
                {/* 选中：红色泼溅 */}
                {selected && (
                  <motion.svg
                    viewBox="0 0 120 120"
                    aria-hidden="true"
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={T.slow}
                    className="pointer-events-none absolute -inset-4 h-[calc(100%+2rem)] w-[calc(100%+2rem)]"
                  >
                    <path
                      d="M22 40c6-18 30-26 46-18 10-10 30-4 30 12 14 4 16 22 4 30 6 14-8 26-22 22-8 12-28 12-34-2-16 4-26-12-18-26-10-6-10-16-6-18z"
                      fill="var(--accent-red)"
                      opacity="0.85"
                    />
                    <circle cx="14" cy="24" r="5" fill="var(--accent-red)" opacity="0.8" />
                    <circle cx="106" cy="30" r="3.5" fill="var(--accent-red)" opacity="0.8" />
                    <circle cx="102" cy="98" r="4" fill="var(--accent-red)" opacity="0.8" />
                  </motion.svg>
                )}

                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  aria-label={`${op.nameZh}${op.ended ? '（已看完）' : ''}`}
                  onClick={() => setActiveId(op.id)}
                  title={op.nameZh}
                  className={`focus-ring op-thumb relative block overflow-hidden bg-[#14181d] transition-transform duration-150 hover:-translate-y-0.5 ${
                    selected ? 'ring-2 ring-accent-red' : 'ring-1 ring-white/25'
                  }`}
                >
                  <Portrait kind={op.portrait} tint={op.tint} className="h-full w-full" />
                  {op.ended && (
                    <span className="absolute inset-x-0 bottom-0 bg-black/80 py-0.5 text-center font-serif text-[10px] leading-none tracking-widest text-white">
                      END
                    </span>
                  )}
                </button>

                <div className="mt-1.5 text-center text-[11px] text-ink-2">{op.nameZh}</div>
              </div>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
}
