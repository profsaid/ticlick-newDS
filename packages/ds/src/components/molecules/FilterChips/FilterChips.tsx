import type { HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';

/** One applied filter, from the filter panel or from a column header. */
export interface FilterChipData {
  /** Id passed to `onRemove`. */
  id: string;
  /** Field label shown before the colon. */
  label: string;
  /** Selected values; the first two are shown, the rest as `+n`. */
  values: string[];
}

export interface FilterChipProps extends HTMLAttributes<HTMLSpanElement> {
  /** Field label. */
  label: string;
  /** Selected values. */
  values: string[];
  /** Called when the × is pressed. */
  onRemove?: () => void;
}

/** One `.fchip` tag: `Label: value, value +n` and a remove button. */
export function FilterChip({ label, values, onRemove, className, ...rest }: FilterChipProps) {
  return (
    <span className={clsx('fchip', className)} {...rest}>
      <span className="text-grey-600">{label}:</span>
      <span className="font-medium text-grey-1000 truncate max-w-[220px]">
        {values.slice(0, 2).join(', ')}
        {values.length > 2 ? ' +' + (values.length - 2) : ''}
      </span>
      <button type="button" aria-label={`Remove ${label} filter`} className="w-5 h-5 rounded inline-flex items-center justify-center text-grey-500 hover:text-red-600 hover:bg-red-50" onClick={onRemove}>
        <Icon name="p:x" size={12} />
      </button>
    </span>
  );
}

export interface FilterChipsProps extends HTMLAttributes<HTMLDivElement> {
  /** Applied filters (panel filters and column-header filters look the same). */
  filters: FilterChipData[];
  /** Called with the filter id when a chip is removed. */
  onRemove?: (id: string) => void;
  /** Called by `Clear Selection`. */
  onClearAll?: () => void;
}

/** Row of applied-filter tags under the table toolbar (`filterChips`). Renders nothing when `filters` is empty. */
export function FilterChips({ filters, onRemove, onClearAll, className, ...rest }: FilterChipsProps) {
  if (!filters.length) return null;
  return (
    <div className={clsx('fchips px-4 pb-3 flex flex-wrap items-center gap-2', className)} {...rest}>
      {filters.map((f) => (
        <FilterChip key={f.id} label={f.label} values={f.values} onRemove={() => onRemove?.(f.id)} />
      ))}
      <button type="button" className="text-xs font-medium text-primary-1000 hover:underline ml-1" onClick={onClearAll}>
        Clear Selection
      </button>
    </div>
  );
}
