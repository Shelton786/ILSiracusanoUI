import { motion } from 'framer-motion';
import { useMapApi } from '@il-siracusano/ui';
import { useAppStore } from '../../store/useAppStore';
import { useLayout } from '@il-siracusano/ui';
import { EASE, T } from '@il-siracusano/ui';
import { BackIcon, HomeIcon } from '@il-siracusano/ui';
import type { ViewMode } from '../../types';

/** 模式切换项。视频里模式切换来自其它入口，这里补一个显式入口（快捷键 1–4）。 */
const TABS: { mode: ViewMode; label: string; hint: string }[] = [
  { mode: 'map', label: '探索', hint: '地点层：自由浏览城市（快捷键 1）' },
  { mode: 'stages', label: '关卡', hint: '关卡层：列表 + 详情（快捷键 2）' },
  { mode: 'story', label: '剧情', hint: '剧情层：线索与分支（快捷键 3）' },
  { mode: 'operators', label: '干员', hint: '干员界面（快捷键 4）' },
];

/**
 * 左上角导航。
 *
 * 结构照录屏：一条深灰横条（直角、无圆角），从左到右依次是
 *   返回箭头 │ 竖分隔线 │ 网络线装饰 + 实心房子
 * 模式切换是补充入口，放在横条右侧外面，不占横条本身。
 *
 * 窄屏（< 640）时模式切换折到第二行，给右上角的理智计数让位。
 */
export function TopNav() {
  const api = useMapApi();
  const { coarse } = useLayout();
  const mode = useAppStore((s) => s.mode);
  const canBack = useAppStore((s) => s.history.length > 0);
  const back = useAppStore((s) => s.back);
  const setMode = useAppStore((s) => s.setMode);
  const selectNode = useAppStore((s) => s.selectNode);

  const goHome = () => {
    selectNode(null);
    api.reset();
  };

  const hover = coarse ? undefined : { scale: 1.05 };

  return (
    <nav aria-label="导航" className="top-nav">
      <div className="top-nav__bar">
        <motion.button
          type="button"
          disabled={!canBack}
          onClick={back}
          aria-label={canBack ? '返回上一个视图' : '返回（当前是第一个视图）'}
          title={canBack ? '返回上一个视图' : '返回（当前是第一个视图）'}
          whileHover={canBack ? hover : undefined}
          whileTap={canBack ? { scale: 0.95 } : undefined}
          transition={T.fast}
          className={`top-nav__btn ${canBack ? 'focus-ring' : 'top-nav__btn--off'}`}
        >
          <BackIcon />
        </motion.button>

        <span className="top-nav__sep" aria-hidden="true" />

        <motion.button
          type="button"
          onClick={goHome}
          aria-label="主页：回到初始视角"
          title="主页：回到初始视角"
          whileHover={hover}
          whileTap={{ scale: 0.95 }}
          transition={T.fast}
          className="focus-ring top-nav__btn top-nav__home"
        >
          <NavNet />
          <HomeIcon className="top-nav__house" />
        </motion.button>
      </div>

      {/* 模式切换（窄屏折到第二行） */}
      <div role="tablist" aria-label="探索模式" className="top-nav__tabs">
        {TABS.map((tab) => {
          const active = mode === tab.mode;
          return (
            <button
              key={tab.mode}
              type="button"
              role="tab"
              aria-selected={active}
              title={tab.hint}
              onClick={() => setMode(tab.mode)}
              className={`focus-ring top-nav__tab ${active ? 'top-nav__tab--on' : ''}`}
            >
              {tab.label}
              {active && (
                <motion.span
                  layoutId="mode-underline"
                  transition={{ duration: 0.18, ease: EASE }}
                  className="top-nav__underline"
                />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

/**
 * 主页按钮背后的网络线装饰。
 *
 * 录屏里房子图标周围有一片「节点 + 连线」星座式的细线图形，
 * 这里是固定坐标的手绘版本（不随机，每次渲染一致）。
 */
function NavNet() {
  return (
    <svg
      className="top-nav__net"
      viewBox="0 0 96 48"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <g stroke="rgba(255,255,255,0.34)" strokeWidth="0.6" fill="none">
        <path d="M2 6 L18 14 L31 5 L44 16 L62 9 L78 18 L94 6" />
        <path d="M2 6 L8 26 L18 14 M8 26 L24 38 L31 5 M24 38 L44 16" />
        <path d="M44 16 L52 34 L62 9 M52 34 L70 42 L78 18 M70 42 L94 30 L94 6" />
        <path d="M8 26 L2 44 M24 38 L18 46 M52 34 L44 46 M70 42 L78 46 M94 30 L88 44" />
        <path d="M18 14 L24 38 M31 5 L52 34 M62 9 L70 42 M78 18 L94 30" />
      </g>
      <g fill="rgba(255,255,255,0.62)">
        <circle cx="2" cy="6" r="1.3" />
        <circle cx="18" cy="14" r="1.6" />
        <circle cx="31" cy="5" r="1.2" />
        <circle cx="44" cy="16" r="1.5" />
        <circle cx="62" cy="9" r="1.2" />
        <circle cx="78" cy="18" r="1.6" />
        <circle cx="94" cy="6" r="1.2" />
        <circle cx="8" cy="26" r="1.4" />
        <circle cx="24" cy="38" r="1.6" />
        <circle cx="52" cy="34" r="1.4" />
        <circle cx="70" cy="42" r="1.5" />
        <circle cx="94" cy="30" r="1.3" />
        <circle cx="2" cy="44" r="1.1" />
        <circle cx="18" cy="46" r="1.2" />
        <circle cx="44" cy="46" r="1.1" />
        <circle cx="78" cy="46" r="1.2" />
        <circle cx="88" cy="44" r="1.1" />
      </g>
    </svg>
  );
}
