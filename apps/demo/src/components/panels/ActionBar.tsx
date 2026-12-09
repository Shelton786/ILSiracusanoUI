import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAppStore } from '../../store/useAppStore';
import { useLayout } from '@il-siracusano/ui';
import { T } from '@il-siracusano/ui';
import type { Stage } from '../../types';

/**
 * 底部操作条（对齐录屏）：突袭模式（红）/ 演习（灰，带禁用斜杠）/ 开始行动（蓝，带斜纹）+ 理智消耗。
 *
 * 补充的状态反馈：
 *   - 理智不足 → 「开始行动」禁用，消耗数字变红
 *   - 幕间关卡不消耗理智，按钮文案改为「进入幕间」
 *   - 点击后在操作条上方浮出提示（不撑高操作条，详情面板不会跟着抖）
 */
export function ActionBar({ stage }: { stage: Stage | null }) {
  const layout = useLayout();
  const raid = useAppStore((s) => s.raid);
  const toggleRaid = useAppStore((s) => s.toggleRaid);
  const sanity = useAppStore((s) => s.sanity);
  const spendSanity = useAppStore((s) => s.spendSanity);

  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 1800);
    return () => window.clearTimeout(timer);
  }, [notice]);

  // 切换关卡时清掉旧提示
  useEffect(() => setNotice(null), [stage?.id]);

  if (!stage) return null;

  const free = stage.apCost === 0;
  const short = !free && sanity.cur < stage.apCost;
  const startLabel = free ? '进入幕间' : '开始行动';
  const hover = layout.coarse ? undefined : { y: -2 };

  const onStart = () => {
    if (short) return;
    if (!free) spendSanity(stage.apCost);
    setNotice(
      free
        ? `已进入 ${stage.code}`
        : `已消耗 ${stage.apCost} 理智${raid ? ' · 突袭模式' : ''}${stage.stars.normal >= 3 ? ' · 代理指挥' : ''}`,
    );
  };

  return (
    <div className="pane-action px-3 pt-3">
      {/* 提示浮在操作条上方，不占高度 */}
      <AnimatePresence>
        {notice && (
          <motion.p
            key={notice}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={T.fast}
            role="status"
            aria-live="polite"
            className="pointer-events-none absolute right-3 bottom-full mb-2 border-l-2 border-accent-blue bg-[rgba(8,10,13,0.92)] px-3 py-1.5 text-[11px] tracking-wide text-ink-1"
          >
            {notice}
          </motion.p>
        )}
      </AnimatePresence>

      <div className="flex items-stretch gap-2">
        {/* 突袭模式 */}
        <motion.button
          type="button"
          disabled={!stage.raidAvailable}
          onClick={toggleRaid}
          aria-pressed={raid}
          whileHover={stage.raidAvailable ? hover : undefined}
          whileTap={stage.raidAvailable ? { scale: 0.97 } : undefined}
          transition={T.fast}
          title={stage.raidAvailable ? '切换突袭模式' : '本关没有突袭模式'}
          className={`focus-ring relative h-12 flex-1 text-sm font-medium transition-colors ${
            !stage.raidAvailable
              ? 'slash-disabled cursor-not-allowed bg-[rgba(60,64,70,0.6)] text-ink-3'
              : raid
                ? 'bg-accent-red text-white ring-1 ring-white'
                : 'bg-accent-red text-white opacity-85 hover:opacity-100'
          }`}
        >
          突袭模式
        </motion.button>

        {/* 演习 */}
        <motion.button
          type="button"
          disabled={!stage.drillAvailable}
          whileHover={stage.drillAvailable ? hover : undefined}
          whileTap={stage.drillAvailable ? { scale: 0.97 } : undefined}
          transition={T.fast}
          title={stage.drillAvailable ? '演习：不消耗理智' : '本关暂不可演习'}
          className={`focus-ring relative h-12 flex-1 text-sm font-medium transition-colors ${
            stage.drillAvailable
              ? 'bg-[rgba(72,78,86,0.9)] text-ink-1 hover:bg-[rgba(92,99,108,0.95)]'
              : 'slash-disabled cursor-not-allowed bg-[rgba(60,64,70,0.6)] text-ink-3'
          }`}
        >
          演习
        </motion.button>

        {/* 开始行动 */}
        <motion.button
          type="button"
          disabled={short}
          onClick={onStart}
          whileHover={short ? undefined : hover}
          whileTap={short ? undefined : { scale: 0.97 }}
          transition={T.fast}
          title={short ? '理智不足' : startLabel}
          className={`focus-ring pattern-hatch relative flex h-12 flex-[1.5] items-center justify-center gap-2 text-sm font-medium transition-colors ${
            short
              ? 'cursor-not-allowed bg-[rgba(30,136,201,0.35)] text-ink-3'
              : 'bg-accent-blue text-white hover:bg-accent-blue-deep'
          }`}
        >
          <span>{startLabel}</span>
          {!free && (
            <span
              className={`font-serif text-xs tabular-nums ${short ? 'text-accent-red' : 'text-white/90'}`}
            >
              -{stage.apCost}
            </span>
          )}
        </motion.button>
      </div>
    </div>
  );
}
