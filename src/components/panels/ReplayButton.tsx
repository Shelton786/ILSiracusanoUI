import { motion } from 'framer-motion';
import { useLayout } from '../../lib/viewport';
import { T } from '../../lib/anim';
import { RefreshIcon } from '../ui/icons';

/** 左下角「再次回顾」：重播整层标记的入场动画。 */
export function ReplayButton({ onClick }: { onClick: () => void }) {
  const { coarse } = useLayout();

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={T.base}
      className="pane-corner pointer-events-none"
    >
      <motion.button
        type="button"
        onClick={onClick}
        whileHover={coarse ? undefined : { scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        transition={T.fast}
        className="focus-ring pointer-events-auto flex items-center gap-2 bg-[rgba(8,10,13,0.82)] px-4 py-2.5 text-sm text-ink-1 transition-colors hover:text-white"
      >
        <span>再次回顾</span>
        <RefreshIcon className="h-4 w-4 text-ink-2" />
      </motion.button>
    </motion.div>
  );
}
