import type { HTMLAttributes } from 'react';
import { clsx } from 'clsx';

export interface BarListRow {
  /** Row name (36-wide column, truncated). */
  label: string;
  /** Count. */
  value: number;
  /** Bar colour (a `var(--c-…)` token). Default `var(--c-primary-1000)`. */
  color?: string;
}

export interface BarListProps extends HTMLAttributes<HTMLDivElement> {
  /** Rows, one bar each. */
  rows: BarListRow[];
  /** Value that fills the bar to 100 %. */
  max: number;
}

/** Horizontal bars with label and count (prototype `npBars`). The prototype returns the rows without a wrapper; here they sit in a div (`display: contents`) to keep the markup of a row identical. */
export function BarList({ rows, max, className, ...rest }: BarListProps) {
  return (
    <div className={clsx('contents', className)} {...rest}>
      {rows.map((r) => (
        <div key={r.label} className="flex items-center gap-3 text-sm">
          <span className="w-36 text-grey-700 truncate">{r.label}</span>
          <span className="flex-1 h-2.5 rounded-full bg-grey-100 overflow-hidden">
            <span className="block h-full rounded-full" style={{ width: `${Math.round((r.value / max) * 100)}%`, background: r.color ?? 'var(--c-primary-1000)' }} />
          </span>
          <span className="w-12 text-right tnum text-grey-900">{r.value}</span>
        </div>
      ))}
    </div>
  );
}

export interface ChartLegendRow {
  /** Swatch colour (`var(--c-…)` token). */
  color: string;
  /** Name. */
  label: string;
  /** Value text, e.g. "150 (50%)". */
  value: string;
}

export interface ChartLegendProps extends HTMLAttributes<HTMLDivElement> {
  /** Legend rows. */
  rows: ChartLegendRow[];
  /** Top margin class: `mt-5` under a gauge, `mt-4` on its own (the prototype swaps it with `.replace`). */
  spacing?: 'mt-5' | 'mt-4';
}

/** Legend rows: pill swatch, name, value (prototype `legend`). */
export function ChartLegend({ rows, spacing = 'mt-5', className, ...rest }: ChartLegendProps) {
  return (
    <div className={clsx('flex flex-col gap-3', spacing, className)} {...rest}>
      {rows.map((r) => (
        <div key={r.label} className="flex items-center gap-4 text-[15px]">
          <span className="w-6 h-3 rounded-full shrink-0" style={{ background: r.color }} />
          <span className="flex-1 text-grey-800">{r.label}</span>
          <span className="text-grey-800" data-count>{r.value}</span>
        </div>
      ))}
    </div>
  );
}
