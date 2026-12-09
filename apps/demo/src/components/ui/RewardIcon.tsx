import { motion } from 'framer-motion';
import { EASE } from '@il-siracusano/ui';
import type { Reward } from '../../types';

/** 奖励图标里的抽象图形（按奖励类型） */
function Glyph({ kind }: { kind: Reward['kind'] }) {
  switch (kind) {
    case 'material':
      return <path d="M12 4l7 4v8l-7 4-7-4V8z" fill="currentColor" opacity="0.85" />;
    case 'chip':
      return (
        <>
          <rect x="7" y="7" width="10" height="10" fill="currentColor" opacity="0.85" />
          <path d="M12 3v4M12 17v4M3 12h4M17 12h4" stroke="currentColor" strokeWidth="1.6" />
        </>
      );
    case 'furniture':
      return <path d="M6 19V9l6-5 6 5v10z" fill="currentColor" opacity="0.85" />;
    default:
      return <path d="M12 3l2.6 6.2 6.4.5-4.9 4.2 1.6 6.4L12 16.6 6.3 20.3l1.6-6.4L3 9.7l6.4-.5z" fill="currentColor" opacity="0.85" />;
  }
}

/**
 * 圆形奖励图标。
 * 绿色环 = 可领取；点击后变为已领取（灰环 + 对勾）。
 */
export function RewardIcon({
  reward,
  claimed,
  onClaim,
}: {
  reward: Reward;
  claimed: boolean;
  onClaim: () => void;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClaim}
      disabled={claimed}
      whileHover={claimed ? undefined : { scale: 1.08 }}
      whileTap={claimed ? undefined : { scale: 0.94 }}
      transition={{ duration: 0.15, ease: EASE }}
      title={claimed ? `${reward.name}（已领取）` : `领取 ${reward.name}`}
      aria-label={claimed ? `${reward.name}（已领取）` : `领取 ${reward.name}`}
      className={`focus-ring relative grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 transition-colors ${
        claimed
          ? 'border-white/20 bg-[rgba(20,24,29,0.9)] text-ink-3'
          : 'border-[#46c47c] bg-[rgba(20,24,29,0.9)] text-ink-1 hover:border-[#6fe09c]'
      }`}
    >
      <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
        {claimed ? (
          <path
            d="M5 12.5l4.5 4.5L19 7.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : (
          <Glyph kind={reward.kind} />
        )}
      </svg>
      {!claimed && (
        <span className="pointer-events-none absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[#46c47c]" />
      )}
    </motion.button>
  );
}
