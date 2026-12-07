import type { HTMLAttributes, ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';

/** Value colour by label (prototype `STAT_C`). Other labels use the default. */
export const STAT_TONES: Record<string, string> = { Pending: 'text-yellow-700', Approved: 'text-green-600', Rejected: 'text-red-600', 'Not uploaded': 'text-grey-600' };

export interface StatCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Metric name (grey, truncated). */
  label: string;
  /** The number / text, `text-2xl font-semibold`. */
  value: ReactNode;
  /** Small grey line under the value ("+12% vs last month"). */
  sub?: ReactNode;
  /** Registry icon in the 40 px primary-50 tile (drawn at 20 px). */
  icon?: string;
  /** Value colour class. Default: from `STAT_TONES` by label, else `text-grey-1000`. */
  valueClassName?: string;
}

/** KPI tile (prototype `npKpi`): label, big value, optional sub line, icon tile on the right. */
export function StatCard({ label, value, sub, icon, valueClassName, className, ...rest }: StatCardProps) {
  return (
    <div className={clsx('card np-kpi !rounded-xl p-4 flex items-start justify-between gap-3', className)} {...rest}>
      <div className="min-w-0">
        <div className="text-sm text-grey-600 truncate">{label}</div>
        <div className={clsx('text-2xl font-semibold mt-1 tnum', valueClassName ?? STAT_TONES[label] ?? 'text-grey-1000')} data-count data-ck={label}>{value}</div>
        {sub && <div className="text-xs text-grey-600 mt-1">{sub}</div>}
      </div>
      {icon && (
        <span className="w-10 h-10 rounded-xl bg-primary-50 text-primary-1000 flex items-center justify-center shrink-0">
          <Icon name={icon} size={20} color="var(--c-primary-1000)" />
        </span>
      )}
    </div>
  );
}

export interface StatCardGroupItem {
  /** Metric name (bold, 16 px). */
  label: string;
  /** Number. */
  value: ReactNode;
  /** Unit in capitals under the number ("APPLICATIONS"). */
  unit: string;
  /** Value colour class. Default: `STAT_TONES` by label, else `text-primary-1000`. */
  valueClassName?: string;
}

export interface StatCardGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** One cell per item; cells share the width equally with a divider between them. */
  items: StatCardGroupItem[];
}

/** Row of stat cells in one card (prototype `statCards`): label, 28 px value, unit. */
export function StatCardGroup({ items, className, style, ...rest }: StatCardGroupProps) {
  return (
    <div className={clsx('card mt-6 grid overflow-hidden', className)} style={{ gridTemplateColumns: `repeat(${items.length},minmax(0,1fr))`, ...style }} {...rest}>
      {items.map((it, i) => (
        <div key={it.label} className={clsx('p-5', i ? 'border-l border-primary-200' : '')}>
          <div className="text-base font-semibold text-grey-1000">{it.label}</div>
          <div className={clsx('text-[28px] font-medium leading-tight mt-1 tnum', it.valueClassName ?? STAT_TONES[it.label] ?? 'text-primary-1000')} data-count data-ck={it.label}>{it.value}</div>
          <div className="text-xs tracking-wide text-grey-600 mt-1">{it.unit}</div>
        </div>
      ))}
    </div>
  );
}
