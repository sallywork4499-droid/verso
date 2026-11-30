'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { ringOf, nextTier, GEM_CLASS, type GemKey } from '@/lib/goalTier';

/**
 * Vòng tiến độ mục tiêu hằng ngày.
 * Vẽ bằng SVG, không phụ thuộc thư viện nào.
 *
 * v2.14: giữa vòng luôn hiện số câu thật đã làm hôm nay (không còn dừng ở ✓).
 * Vòng tô theo dải đá quý: ngọc trai → vàng hồng → hổ phách → hồng ngọc →
 * thạch anh tím. Qua mục tiêu thì vòng mới chạy đè lên vòng cũ.
 * Vừa lên nấc thì vòng nảy nhẹ và toả quầng sáng đúng màu viên mới.
 */
export default function GoalRing({
  done,
  goal,
  size = 34,
}: {
  done: number;
  goal: number;
  size?: number;
}) {
  const ring = ringOf(done, goal);
  const next = nextTier(done, goal);
  const id = useId().replace(/:/g, '');
  const r = (size - 5) / 2;
  const c = 2 * Math.PI * r;

  // Chỉ chạy hiệu ứng khi nấc tăng trong lúc đang dùng, không chạy lúc mở app
  const prevLevel = useRef(ring.tier.level);
  const [burst, setBurst] = useState(0);
  useEffect(() => {
    if (ring.tier.level > prevLevel.current) setBurst((b) => b + 1);
    prevLevel.current = ring.tier.level;
  }, [ring.tier.level]);

  const label = `${done} câu hôm nay, mục tiêu ${goal}. ${ring.tier.label}.${
    next ? ` Còn ${next.left} câu tới ${next.tier.label}.` : ''
  }`;
  const text = String(done).length >= 3 ? 'text-[8px]' : 'text-[10px]';

  const gradient = (gem: GemKey, suffix: string) => (
    <linearGradient id={`${id}${suffix}`} x1="0" y1="0" x2="1" y2="1" className={GEM_CLASS[gem]}>
      <stop offset="0" className="gem-stop-a" />
      <stop offset="1" className="gem-stop-b" />
    </linearGradient>
  );

  return (
    <span
      className="relative inline-flex shrink-0 items-center justify-center"
      title={label}
      aria-label={label}
      data-tier={ring.tier.key}
    >
      {burst > 0 && (
        <span
          key={`b${burst}`}
          aria-hidden="true"
          className={`gem-burst pointer-events-none absolute inset-0 rounded-full ${
            ring.tier.key === 'none' ? '' : GEM_CLASS[ring.tier.key]
          }`}
        />
      )}
      <svg
        key={`s${burst}`}
        width={size}
        height={size}
        className={`-rotate-90 ${burst > 0 ? 'gem-levelup' : ''}`}
        aria-hidden="true"
      >
        <defs>
          {gradient(ring.fill, 'f')}
          {ring.base && gradient(ring.base, 'b')}
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth="3.5"
          className={ring.base ? undefined : 'stroke-sand'}
          stroke={ring.base ? `url(#${id}b)` : undefined}
        />
        {ring.pct > 0 && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - ring.pct)}
            stroke={`url(#${id}f)`}
            className="transition-[stroke-dashoffset] duration-500"
          />
        )}
      </svg>
      <span className={`absolute font-bold leading-none tabular-nums text-ink ${text}`}>{done}</span>
    </span>
  );
}
