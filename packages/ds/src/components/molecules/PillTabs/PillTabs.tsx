import type { HTMLAttributes } from 'react';
import { clsx } from 'clsx';

/** One pill. */
export interface PillTab {
  /** Visible label (also the value unless `value` is given). */
  label: string;
  /** Optional value, defaults to `label`. */
  value?: string;
  /** Count after the label; how it looks depends on `countStyle`. */
  count?: number | string;
}

/**
 * `pill`: 36 px pill switch (Upcoming / Past, Notes / Tasks, Invoices / Payments, Programs / Compare, Required / Other).
 * `chip`: 32 px Follow-ups chips (`fuChips`, Unresolved / Resolved) with a divider in front.
 */
export type PillTabsVariant = 'pill' | 'chip';
/** `tab-n`: orange number after a space · `muted`: small grey number (`ml-1.5 text-xs`) · `paren`: ` (n)` in the label. */
export type PillCountStyle = 'tab-n' | 'muted' | 'paren';

export interface PillTabsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Pills to show. */
  tabs: PillTab[];
  /** Value of the active pill. */
  value?: string;
  /** Called with the pill value. */
  onChange?: (value: string) => void;
  /** Layout, default `pill`. */
  variant?: PillTabsVariant;
  /** How counts are written, default `tab-n`. Ignored for `chip` (always the small number). */
  countStyle?: PillCountStyle;
}

/** Pill switch used above tables and lists (`h-9 px-4 rounded-full`), and the Follow-ups status chips. */
export function PillTabs({ tabs, value, onChange, variant = 'pill', countStyle = 'tab-n', className, ...rest }: PillTabsProps) {
  if (variant === 'chip') {
    return (
      <div className={clsx('fu-chips', className)} {...rest}>
        <span className="w-px h-6 bg-primary-200 mr-1"></span>
        {tabs.map((t) => {
          const v = t.value ?? t.label;
          const on = v === value;
          return (
            <span key={v} role="button" tabIndex={0} aria-pressed={on} className={clsx('fu-chip', on && 'on')} onClick={() => onChange?.(v)}>
              {t.label}
              {t.count != null && <span className={clsx('text-xs', on ? 'text-primary-1000' : 'text-grey-500')}>{t.count}</span>}
            </span>
          );
        })}
      </div>
    );
  }
  return (
    <div className={clsx('flex items-center gap-2', className)} {...rest}>
      {tabs.map((t) => {
        const v = t.value ?? t.label;
        const on = v === value;
        return (
          <button
            key={v}
            type="button"
            className={clsx(
              'h-9 px-4 rounded-full text-sm transition',
              on ? 'bg-primary-100 text-primary-1000 font-medium' : 'bg-white border border-primary-200 text-grey-700 hover:bg-primary-50',
            )}
            aria-pressed={on}
            onClick={() => onChange?.(v)}
          >
            {t.label}
            {t.count != null && countStyle === 'paren' && <> ({t.count})</>}
            {t.count != null && countStyle === 'tab-n' && (
              <>
                {' '}
                <span className="tab-n">{t.count}</span>
              </>
            )}
            {t.count != null && countStyle === 'muted' && (
              <span className={clsx('ml-1.5 text-xs', on ? 'text-primary-1000' : 'text-grey-500')}>{t.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
