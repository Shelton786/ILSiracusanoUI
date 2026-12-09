import { motion } from 'framer-motion';
import { useAppStore } from '../../store/useAppStore';
import { slideSides, useLayout } from '@il-siracusano/ui';
import { T, slide } from '@il-siracusano/ui';
import { HexStar } from '@il-siracusano/ui';
import { RewardIcon } from '../ui/RewardIcon';
import { ChevronIcon, MapIcon, SkullIcon } from '@il-siracusano/ui';
import type { LocationNode, Stage } from '../../types';

/**
 * 右侧关卡详情面板（对齐录屏的字段顺序与层级）：
 * OPERATION → 编号 → 关卡名 → 完成度六边形 → 推荐等级红条 → 描述与机制
 * → 敌方情报 / 地图 方钮 → 报酬 → 代理指挥。
 *
 * 切换关卡时内容即时替换（录屏实测 <0.1s），只有面板整体进出才有位移动画。
 *
 * 窄屏（堆叠 / 横屏）顶部多一条折叠把手：收起后只剩关卡名，把地图让出来。
 */
export function StageDetailPanel({
  stage,
  node,
}: {
  stage: Stage;
  node: LocationNode | null;
}) {
  const layout = useLayout();
  const proxy = useAppStore((s) => s.proxy);
  const toggleProxy = useAppStore((s) => s.toggleProxy);
  const claimed = useAppStore((s) => s.claimedRewardIds);
  const claimReward = useAppStore((s) => s.claimReward);
  const openOverlay = useAppStore((s) => s.openOverlay);
  const collapsed = useAppStore((s) => s.detailCollapsed);
  const toggleDetail = useAppStore((s) => s.toggleDetail);

  const claimedCount = stage.rewards.filter((r) => claimed.includes(r.id)).length;
  const motion$ = slide(slideSides(layout).detail);

  return (
    <motion.aside
      initial={motion$.initial}
      animate={motion$.animate}
      exit={motion$.exit}
      transition={motion$.transition}
      aria-label={`关卡 ${stage.code} 详情`}
      data-collapsed={collapsed}
      className="pane-detail"
    >
      {/* 折叠把手：桌面端隐藏 */}
      <button
        type="button"
        onClick={toggleDetail}
        aria-expanded={!collapsed}
        aria-label={collapsed ? '展开关卡详情' : '收起关卡详情'}
        className="pane-detail-handle focus-ring shrink-0 items-center gap-2.5 border-b border-white/10 px-4 py-2 text-left"
      >
        <span className="h-1 w-8 shrink-0 rounded-full bg-white/30" />
        <span className="font-serif text-xs tracking-wider text-ink-2">{stage.code}</span>
        <span className="min-w-0 flex-1 truncate text-sm text-ink-1">{stage.name}</span>
        <ChevronIcon
          className={`h-4 w-4 shrink-0 text-ink-2 transition-transform duration-150 ${
            collapsed ? 'rotate-180' : ''
          }`}
        />
      </button>

      <div className="pane-detail-body thin-scroll flex-1 overflow-y-auto px-6 py-5 max-lg:px-4 max-lg:py-4">
        {/* 头部 */}
        <div className="flex items-baseline justify-between">
          <span className="font-serif text-[11px] tracking-[0.3em] text-ink-3">OPERATION</span>
          {node && <span className="truncate text-[11px] text-ink-3">{node.name}</span>}
        </div>
        <div className="mt-1 font-serif text-4xl leading-none tracking-tight text-ink-1">
          {stage.code}
        </div>
        <h2 className="mt-2 text-2xl leading-snug font-medium text-ink-1">{stage.name}</h2>

        {/* 完成度：3 枚常规 + 1 枚突袭 */}
        <div className="mt-4 flex items-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <HexStar key={i} done={i < stage.stars.normal} />
          ))}
          <span className="mx-1 h-3 w-px bg-white/20" />
          <HexStar raid done={stage.stars.raid} />
          <span className="ml-2 text-[11px] text-ink-3">
            {stage.stars.normal}/3 · 突袭{stage.stars.raid ? '已达成' : '未达成'}
          </span>
        </div>

        {/* 推荐等级红条 */}
        <div className="mt-4 bg-accent-red px-3 py-1.5 text-xs text-white">
          <span className="tracking-widest opacity-90">{stage.recommended.label}</span>
          <span className="ml-3 font-medium">{stage.recommended.level}</span>
        </div>

        {/* 描述与机制 */}
        <p className="mt-4 text-sm leading-relaxed text-ink-2">{stage.desc}</p>
        {stage.mechanic && (
          <div className="mt-4 border-l-2 border-accent-blue pl-3">
            <div className="text-sm font-medium text-ink-1">&lt;{stage.mechanic.title}&gt;</div>
            <p className="mt-1 text-xs leading-relaxed text-ink-2">{stage.mechanic.text}</p>
          </div>
        )}

        {/* 敌方情报 / 地图 */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <ThumbButton
            label="敌方情报"
            hint="查看本关敌人构成"
            onClick={() => openOverlay({ type: 'enemy', stageId: stage.id })}
          >
            <SkullIcon className="h-6 w-6" />
          </ThumbButton>
          <ThumbButton
            label="地图"
            hint="查看关卡地形预览"
            onClick={() => openOverlay({ type: 'minimap', stageId: stage.id })}
          >
            <MapIcon className="h-6 w-6" />
          </ThumbButton>
        </div>

        {/* 报酬 */}
        <div className="mt-5">
          <div className="flex items-center justify-between">
            <span className="text-xs tracking-widest text-ink-2">报酬</span>
            <span className="text-[11px] text-ink-3 tabular-nums">
              {claimedCount}/{stage.rewards.length} 已领取
            </span>
          </div>
          <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
            {stage.rewards.map((reward) => (
              <RewardIcon
                key={reward.id}
                reward={reward}
                claimed={claimed.includes(reward.id)}
                onClaim={() => claimReward(reward.id)}
              />
            ))}
            {claimedCount < stage.rewards.length && (
              <button
                type="button"
                onClick={() =>
                  stage.rewards.forEach((r) => {
                    if (!claimed.includes(r.id)) claimReward(r.id);
                  })
                }
                className="focus-ring ml-auto border border-white/20 px-3 py-1.5 text-xs text-ink-1 transition-colors hover:border-white/60 hover:text-white"
              >
                全部领取
              </button>
            )}
          </div>
        </div>

        {/* 代理指挥 */}
        <label className="mt-5 flex cursor-pointer items-center gap-3 border border-white/15 px-3 py-2.5 transition-colors hover:border-white/35">
          <input
            type="checkbox"
            checked={proxy}
            onChange={toggleProxy}
            className="h-4 w-4 accent-[#2aa7e0]"
          />
          <span className="text-sm text-ink-1">代理指挥</span>
          <span className="ml-auto text-[11px] text-ink-3">
            {stage.stars.normal >= 3 ? '可用' : '需三星通关'}
          </span>
        </label>
      </div>
    </motion.aside>
  );
}

/** 带缩略图的方形按钮（敌方情报 / 地图） */
function ThumbButton({
  label,
  hint,
  onClick,
  children,
}: {
  label: string;
  hint: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      title={hint}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.97 }}
      transition={T.fast}
      className="focus-ring pattern-hatch group relative flex h-20 flex-col justify-end border border-white/20 bg-[rgba(20,24,29,0.9)] p-2.5 text-left transition-colors hover:border-white/60"
    >
      <span className="absolute top-2.5 right-2.5 text-ink-2 transition-colors group-hover:text-white">
        {children}
      </span>
      <span className="text-sm text-ink-1">{label}</span>
    </motion.button>
  );
}

