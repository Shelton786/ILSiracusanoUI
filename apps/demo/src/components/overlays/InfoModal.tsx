import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { T } from '@il-siracusano/ui';
import { CloseIcon } from '@il-siracusano/ui';
import type { Stage } from '../../types';

/** 按关卡 id 生成稳定的伪随机数，保证同一关每次打开看到同一张预览 */
function seedOf(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function rand(seed: number, i: number): number {
  const x = Math.sin(seed + i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

const ENEMIES = [
  { name: '家族打手', trait: '近战 · 成群出现，会优先攻击最近的干员' },
  { name: '持枪看守', trait: '远程 · 攻击距离较远，部署时注意掩体' },
  { name: '账簿书记', trait: '支援 · 周期性强化周围敌人，建议优先清除' },
];

/**
 * 关卡浮层：敌方情报 / 关卡地图预览。
 * 视频里这两枚按钮只有缩略图，这里补上内容（程序化生成，不使用外部素材）。
 *
 * 点遮罩或 Esc 关闭；打开时焦点移入，关闭后归还。
 */
export function InfoModal({
  type,
  stage,
  onClose,
}: {
  type: 'enemy' | 'minimap';
  stage: Stage;
  onClose: () => void;
}) {
  const seed = seedOf(stage.id);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });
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
      aria-label={type === 'enemy' ? `${stage.code} 敌方情报` : `${stage.code} 地图预览`}
      onClick={onClose}
      className="pointer-events-auto absolute inset-0 z-40 grid place-items-center bg-black/55 px-4 backdrop-blur-sm"
    >
      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8 }}
        transition={T.base}
        onClick={(e) => e.stopPropagation()}
        className="thin-scroll max-h-[86vh] w-full max-w-lg overflow-y-auto border border-white/15 bg-[rgba(10,12,15,0.96)] p-6"
      >
        <div className="flex items-start justify-between">
          <div>
            <div className="font-serif text-[11px] tracking-[0.3em] text-ink-3">
              {type === 'enemy' ? 'ENEMY INTEL' : 'TERRAIN'}
            </div>
            <h2 className="mt-1 text-xl font-medium text-ink-1">
              {stage.code} · {stage.name}
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="关闭"
            title="关闭（Esc）"
            className="focus-ring grid h-9 w-9 place-items-center text-ink-3 transition-colors hover:text-white"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        {type === 'enemy' ? (
          <ul className="mt-5 space-y-3">
            {ENEMIES.map((enemy, i) => (
              <motion.li
                key={enemy.name}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ ...T.base, delay: 0.04 + i * 0.04 }}
                className="flex items-start gap-3 border-l-2 border-accent-red pl-3"
              >
                <div>
                  <div className="text-sm font-medium text-ink-1">{enemy.name}</div>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-2">{enemy.trait}</p>
                </div>
              </motion.li>
            ))}
          </ul>
        ) : (
          <div className="mt-5">
            <svg
              viewBox="0 0 480 300"
              className="block h-auto w-full border border-white/10 bg-[#12161b]"
              role="img"
              aria-label={`${stage.code} 地形预览：蓝色为可部署区，红色为敌方出现点，深色为不可通行`}
            >
              {Array.from({ length: 12 * 7 }).map((_, i) => {
                const col = i % 12;
                const row = Math.floor(i / 12);
                const r = rand(seed, i);
                const blocked = r > 0.72;
                const deploy = col <= 1 && r < 0.5;
                const spawn = col >= 10 && r > 0.45;
                const fill = blocked
                  ? '#2a323b'
                  : deploy
                    ? 'rgba(42,167,224,0.35)'
                    : spawn
                      ? 'rgba(200,16,46,0.35)'
                      : '#1a1f25';
                return (
                  <rect
                    key={i}
                    x={col * 40 + 2}
                    y={row * 40 + 10}
                    width={36}
                    height={36}
                    fill={fill}
                    stroke="rgba(255,255,255,0.06)"
                  />
                );
              })}
            </svg>
            <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] text-ink-3">
              <span className="flex items-center gap-1.5">
                <i className="h-2.5 w-2.5 bg-[#2aa7e0]" /> 可部署
              </span>
              <span className="flex items-center gap-1.5">
                <i className="h-2.5 w-2.5 bg-[#c8102e]" /> 敌方出现
              </span>
              <span className="flex items-center gap-1.5">
                <i className="h-2.5 w-2.5 bg-[#2a323b]" /> 不可通行
              </span>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
