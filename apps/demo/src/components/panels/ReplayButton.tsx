import { motion } from 'framer-motion';
import { useLayout } from '@il-siracusano/ui';
import { T } from '@il-siracusano/ui';
import { RefreshIcon } from '@il-siracusano/ui';

/**
 * 左下角「再次回顾」：重播整层标记的入场动画。
 *
 * 样式照录屏：顶边斜切的半透明灰面板，底纹是半调网点，
 * 中间压着一段大圆弧亮区；文字在上、圆形箭头在下，都水平居中。
 */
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
        className="focus-ring replay"
      >
        <span className="replay__text">再次回顾</span>
        <RefreshIcon className="replay__icon" />
      </motion.button>
    </motion.div>
  );
}
