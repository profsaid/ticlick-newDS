import type { HTMLAttributes } from 'react';
import { clsx } from 'clsx';

export interface GaugeSegment {
  /** Share (any unit; segments are scaled to the half circle by their sum). */
  p: number;
  /** Stroke colour (`var(--c-…)` token). */
  color: string;
}

export interface GaugeProps extends HTMLAttributes<HTMLDivElement> {
  /** Arc segments, left to right. */
  segments: GaugeSegment[];
  /** Number in the middle. */
  total?: string;
  /** Caption under the number. */
  caption?: string;
}

const CX = 90, CY = 84, R = 70, GAP = 7;
const pt = (t: number): [number, number] => [CX + R * Math.cos((t * Math.PI) / 180), CY - R * Math.sin((t * Math.PI) / 180)];

/** Half-circle gauge with rounded segments and the total in the middle (prototype `gauge`). */
export function Gauge({ segments, total = '184,287', caption = 'TOTAL LEADS', className, ...rest }: GaugeProps) {
  const tot = segments.reduce((s, x) => s + x.p, 0);
  let a = 180;
  const paths = segments.map((s, i) => {
    const sweep = (s.p / tot) * 180;
    const st = a - (a === 180 ? 0 : GAP / 2);
    const en = a - sweep + (a - sweep <= 0 ? 0 : GAP / 2);
    a -= sweep;
    const [x1, y1] = pt(st);
    const [x2, y2] = pt(en);
    return <path key={i} d={`M${x1.toFixed(1)} ${y1.toFixed(1)}A${R} ${R} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`} stroke={s.color} strokeWidth="18" strokeLinecap="round" fill="none" />;
  });
  return (
    <div className={clsx('relative mx-auto', className)} style={{ width: 180, height: 92 }} {...rest}>
      <svg width="180" height="92" viewBox="0 0 180 92" aria-hidden="true" data-gauge>{paths}</svg>
      <div className="absolute inset-x-0 bottom-0 text-center leading-tight">
        <div className="text-lg font-medium text-grey-800" data-count>{total}</div>
        <div className="text-[11px] tracking-wide text-grey-600">{caption}</div>
      </div>
    </div>
  );
}
