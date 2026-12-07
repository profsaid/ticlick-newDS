import type { HTMLAttributes, ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';

/** One tab of a `.tabrow`. */
export interface TabItem {
  /** Visible label (also the value when `value` is not given). */
  label: string;
  /** Optional unique value, defaults to `label`. */
  value?: string;
  /** Orange count after the label, no brackets (prototype `tabN`). Leave out for no count. */
  count?: number | string;
  /** Optional icon (`vx:` / `tc:` name, drawn at 18 px). The prototype adds these to module tabs only; stage tabs never have one (T-010). */
  icon?: string;
}

export interface TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Tabs to render (`tabsRow`, `npTabs`, `leadTabs`, `schTabs`). */
  tabs: TabItem[];
  /** Value of the active tab. */
  value?: string;
  /** Called with the tab value when a tab is clicked. */
  onChange?: (value: string) => void;
  /** Extra content at the end of the row (the Follow-ups `fu-chips`, see PillTabs). */
  children?: ReactNode;
}

/** Page / card tab row (`.tabrow`): label + orange count, 64 px high, active tab has a 2 px primary underline. Scrolls horizontally when it overflows. */
export function Tabs({ tabs, value, onChange, children, className, ...rest }: TabsProps) {
  return (
    <div className={clsx('tabrow', className)} role="tablist" {...rest}>
      {tabs.map((t) => {
        const v = t.value ?? t.label;
        const on = v === value;
        return (
          <button
            key={v}
            type="button"
            role="tab"
            aria-selected={on}
            className={clsx(on && 'on', t.icon && 'has-tico')}
            data-tico={t.icon ? '1' : undefined}
            onClick={() => onChange?.(v)}
          >
            {t.icon && (
              <span className="tico">
                <Icon name={t.icon} size={18} />
              </span>
            )}
            {t.label}
            {t.count != null && t.count !== '' && (
              <>
                {' '}
                <span className="tab-n">{t.count}</span>
              </>
            )}
          </button>
        );
      })}
      {children}
    </div>
  );
}
