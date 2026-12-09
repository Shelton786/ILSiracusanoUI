import type { PortraitKind } from '../../types';

/**
 * 程序化立绘。
 *
 * 不使用任何外部图片：用几何剪影拼出人物轮廓，
 * 造型元素（耳/兜帽/书/盾）按 portrait 类型变化，主色跟随 operator.tint。
 * 风格上对齐录屏「深色底 + 高对比剪影 + 少量强调色」的立绘语言。
 */
export function Portrait({
  kind,
  tint,
  label,
  className = '',
}: {
  kind: PortraitKind;
  tint: string;
  /** 传了就是有意义的图像（读屏会念）；不传当作装饰忽略 */
  label?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 400 640"
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <defs>
        <linearGradient id={`coat-${kind}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#232a32" />
          <stop offset="1" stopColor="#0d1014" />
        </linearGradient>
        <linearGradient id={`glow-${kind}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={tint} stopOpacity="0.55" />
          <stop offset="1" stopColor={tint} stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* 背后的光带 */}
      <path d="M60 640 L150 60 L250 60 L340 640 Z" fill={`url(#glow-${kind})`} opacity="0.5" />

      {/* 披风 / 大衣 */}
      <path
        d="M200 150 L285 205 L330 640 L70 640 L115 205 Z"
        fill={`url(#coat-${kind})`}
        stroke="#3a434d"
        strokeWidth="2"
      />
      {/* 衣襟 */}
      <path d="M200 150 L200 640" stroke={tint} strokeWidth="3" opacity="0.9" />
      <path d="M200 190 L160 250 L185 640" fill="none" stroke="#454f5a" strokeWidth="2" />
      <path d="M200 190 L240 250 L215 640" fill="none" stroke="#454f5a" strokeWidth="2" />

      {/* 肩 */}
      <path d="M115 205 L200 150 L285 205 L255 235 L200 205 L145 235 Z" fill="#2c343d" />

      {/* 头 */}
      <circle cx="200" cy="112" r="42" fill="#1a1f25" stroke="#454f5a" strokeWidth="2" />
      {/* 颈 */}
      <path d="M184 148 L216 148 L220 176 L180 176 Z" fill="#161a20" />
      {/* 领口高光 */}
      <path d="M172 150 L200 172 L228 150" fill="none" stroke={tint} strokeWidth="3" />
      {/* 左侧轮廓光 */}
      <path
        d="M115 205 L70 640"
        fill="none"
        stroke="#e8eef7"
        strokeWidth="2"
        opacity="0.35"
      />

      {/* 类型特征 */}
      {kind === 'wolf' && (
        <>
          <path d="M165 78 L158 40 L186 68 Z" fill="#1a1f25" stroke="#454f5a" strokeWidth="2" />
          <path d="M235 78 L242 40 L214 68 Z" fill="#1a1f25" stroke="#454f5a" strokeWidth="2" />
          <path d="M258 300 L352 520" stroke={tint} strokeWidth="5" strokeLinecap="round" />
          <path d="M250 290 L266 310" stroke="#e8eef7" strokeWidth="4" strokeLinecap="round" />
        </>
      )}

      {kind === 'falcon' && (
        <>
          <path d="M158 100 L200 62 L242 100 L200 86 Z" fill="#1a1f25" stroke="#454f5a" strokeWidth="2" />
          <path d="M200 118 L222 128 L200 138 Z" fill={tint} />
          <path d="M285 205 L340 250 L300 262 Z" fill="#2c343d" stroke="#454f5a" strokeWidth="2" />
          <path d="M300 262 L352 330 L312 322 Z" fill="#232a32" stroke="#454f5a" strokeWidth="2" />
        </>
      )}

      {kind === 'scribe' && (
        <>
          <rect x="228" y="330" width="76" height="56" fill="#1a1f25" stroke={tint} strokeWidth="3" />
          <path d="M228 358 L304 358" stroke={tint} strokeWidth="2" />
          <path d="M262 330 L262 386" stroke="#454f5a" strokeWidth="2" />
          <path d="M150 250 L120 180" stroke="#e8eef7" strokeWidth="3" strokeLinecap="round" />
          <path d="M120 180 L132 196" stroke={tint} strokeWidth="4" strokeLinecap="round" />
        </>
      )}

      {kind === 'guard' && (
        <>
          <path
            d="M200 300 L270 322 L262 430 L200 478 L138 430 L130 322 Z"
            fill="#1a1f25"
            stroke={tint}
            strokeWidth="3"
          />
          <path d="M200 330 L200 450" stroke={tint} strokeWidth="2" />
          <path d="M158 372 L242 372" stroke={tint} strokeWidth="2" />
          <path d="M115 205 L92 250 L128 258 Z" fill="#2c343d" stroke="#454f5a" strokeWidth="2" />
          <path d="M285 205 L308 250 L272 258 Z" fill="#2c343d" stroke="#454f5a" strokeWidth="2" />
        </>
      )}

      {/* 底部收束 */}
      <path d="M40 640 L360 640" stroke="#454f5a" strokeWidth="2" />
    </svg>
  );
}
