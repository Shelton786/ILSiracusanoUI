import { useAppStore } from '../../store/useAppStore';
import { useAnimatedNumber } from '@il-siracusano/ui';
import { BoltIcon } from '@il-siracusano/ui';

/**
 * 右上角理智计数（对齐录屏：闪电图标 + 当前/上限）。
 * 理智不足时数字变红；数值变化时有计数滚动。
 */
export function SanityCounter({ need = 0 }: { need?: number }) {
  const sanity = useAppStore((s) => s.sanity);
  const shown = useAnimatedNumber(sanity.cur);
  const short = need > 0 && sanity.cur < need;

  return (
    <div
      className="pointer-events-none absolute top-3 right-3 z-30 flex items-center gap-2 bg-[rgba(10,12,15,0.78)] px-3 py-2 sm:top-4 sm:right-4"
      aria-label={`理智 ${sanity.cur} / ${sanity.max}`}
    >
      <BoltIcon className={`h-4 w-4 ${short ? 'text-accent-red' : 'text-accent-blue'}`} />
      <span className="font-serif text-sm leading-none tracking-wider tabular-nums">
        <span className={short ? 'text-accent-red' : 'text-ink-1'}>{shown}</span>
        <span className="text-ink-3">/{sanity.max}</span>
      </span>
    </div>
  );
}
