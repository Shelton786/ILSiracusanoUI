/**
 * 完成度徽标（对齐录屏右侧详情面板的青色六边形）。
 * 已达成 = 实心（常规青蓝 / 突袭红）；未达成 = 白色空心。
 * 六边形用 clip-path 切出来（做法参考 ak-ui 的 .ak-level）。
 */
const HEX = 'polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%)';

export function HexStar({
  done,
  raid = false,
  size = 22,
}: {
  done: boolean;
  raid?: boolean;
  size?: number;
}) {
  const fill = raid ? 'var(--accent-red)' : 'var(--accent-blue)';

  return (
    <span
      className="relative inline-block shrink-0"
      style={{ width: size, height: size * 1.1 }}
      aria-hidden="true"
    >
      {/* 白色描边层 */}
      <span className="absolute inset-0 bg-white/85" style={{ clipPath: HEX }} />
      {/* 内芯 */}
      <span
        className="absolute inset-[1.5px]"
        style={{
          clipPath: HEX,
          background: done ? fill : 'rgba(11,13,16,0.92)',
        }}
      />
      {/* 达成时的高光 */}
      {done && (
        <span
          className="absolute inset-[1.5px] opacity-55"
          style={{
            clipPath: HEX,
            background: 'linear-gradient(135deg, rgba(255,255,255,0.55), transparent 48%, rgba(0,0,0,0.25))',
          }}
        />
      )}
    </span>
  );
}
