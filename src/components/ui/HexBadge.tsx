import type { NodeState } from '../../types';

/**
 * 六边形状态徽章。
 * 蓝色实心 = 已通关；白色空心 = 可进入；灰色 = 未解锁。
 */
export function HexBadge({
  state,
  size = 20,
  className = '',
}: {
  state: NodeState;
  size?: number;
  className?: string;
}) {
  const fill =
    state === 'done' ? 'var(--accent-blue)' : state === 'open' ? '#f2f4f6' : '#7b848e';
  const inner = state === 'locked' ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.35)';

  return (
    <svg
      width={size}
      height={size * 1.1}
      viewBox="0 0 20 22"
      className={className}
      aria-hidden="true"
    >
      <polygon
        points="10,0 20,5.5 20,16.5 10,22 0,16.5 0,5.5"
        fill={fill}
        stroke="rgba(0,0,0,0.55)"
        strokeWidth="1.2"
      />
      <polygon points="10,5 15.5,8.2 15.5,13.8 10,17 4.5,13.8 4.5,8.2" fill={inner} />
    </svg>
  );
}
