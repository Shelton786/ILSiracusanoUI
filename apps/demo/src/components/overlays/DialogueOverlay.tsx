import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { EASE, T } from '@il-siracusano/ui';
import type { DialogueChoice, DialogueScene } from '../../types';

/** 每条气泡的间隔（秒） */
const LINE_GAP = 0.15;

/**
 * 对话浮层（对齐录屏：背景整体虚化，NPC 气泡在左、主角气泡在右，气泡自下而上依次出现）。
 *
 * 每条气泡间隔 0.15s；全部出现后底部给出选项或「结束」。
 * 补充交互：
 *   - 点空白处 / 空格 / 回车 → 跳过逐条出现，直接看全部（选项也会立刻可点）
 *   - 打开时焦点移入浮层，关闭后归还给触发元素
 *   - Esc 关闭由 App 的全局快捷键统一处理
 */
export function DialogueOverlay({
  scene,
  onChoose,
  onFinish,
}: {
  scene: DialogueScene;
  onChoose: (choice: DialogueChoice) => void;
  onFinish: () => void;
}) {
  const choices = scene.choices ?? [];
  const [skipped, setSkipped] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  const gap = skipped ? 0 : LINE_GAP;
  const footerDelay = skipped ? 0 : 0.1 + scene.lines.length * LINE_GAP;

  // 换场景时重新逐条出现
  useEffect(() => setSkipped(false), [scene.id]);

  // 焦点管理：移入浮层，卸载时归还
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    panelRef.current?.focus({ preventScroll: true });
    return () => prev?.focus?.();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={T.base}
      role="dialog"
      aria-modal="true"
      aria-label={scene.title}
      onClick={() => setSkipped(true)}
      className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-black/45 px-4 backdrop-blur-md"
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        onKeyDown={(e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            setSkipped(true);
          }
        }}
        className="flex max-h-full w-full max-w-3xl flex-col outline-none"
      >
        {/* 标题 */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={T.base}
          className="mb-4 flex items-center gap-3"
        >
          <span className="h-3 w-3 rotate-45 bg-accent-orange" />
          <h2 className="text-lg font-medium text-ink-1">{scene.title}</h2>
        </motion.div>

        {/* 气泡 */}
        <div className="thin-scroll flex-1 space-y-3 overflow-y-auto pr-1">
          {scene.lines.map((line, i) => (
            <motion.div
              key={line.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.15, delay: 0.1 + i * gap, ease: EASE }}
              className={`flex items-start gap-3 ${
                line.side === 'me' ? 'flex-row-reverse' : 'flex-row'
              }`}
            >
              {/* 头像 */}
              <span
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/30 text-xs font-medium text-white"
                style={{ background: line.tint }}
                aria-hidden="true"
              >
                {line.speaker.slice(0, 1)}
              </span>

              {/* 气泡 */}
              <div
                className={`max-w-[78%] border px-4 py-3 ${
                  line.side === 'me'
                    ? 'border-white/25 bg-[rgba(32,37,44,0.95)]'
                    : 'border-white/15 bg-[rgba(10,12,15,0.95)]'
                }`}
              >
                <div className="text-[11px] tracking-widest text-ink-3">{line.speaker}</div>
                <p className="mt-1 text-sm leading-relaxed text-ink-1">{line.text}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* 选项 / 结束 */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16, delay: footerDelay, ease: EASE }}
          className="mt-5 flex flex-wrap items-center justify-end gap-2"
        >
          {choices.length > 0 ? (
            choices.map((choice) => (
              <button
                key={choice.label}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onChoose(choice);
                }}
                className={`focus-ring border px-4 py-2.5 text-sm transition-colors ${
                  choice.nextSceneId
                    ? 'border-accent-orange bg-accent-orange text-bg-0 hover:opacity-90'
                    : 'border-white/25 bg-[rgba(10,12,15,0.9)] text-ink-1 hover:border-white/60'
                }`}
              >
                {choice.label}
              </button>
            ))
          ) : (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onFinish();
              }}
              className="focus-ring border border-white/25 bg-[rgba(10,12,15,0.9)] px-5 py-2.5 text-sm text-ink-1 transition-colors hover:border-white/60"
            >
              结束
            </button>
          )}
        </motion.div>

        {/* 还没出完时的提示 */}
        {!skipped && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.2 }}
            className="mt-3 text-right text-[11px] tracking-widest text-ink-3"
          >
            点击空白处跳过
          </motion.p>
        )}
      </div>
    </motion.div>
  );
}
