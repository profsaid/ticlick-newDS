import type { AnchorHTMLAttributes } from 'react';
import { clsx } from 'clsx';

export interface NavSubItemProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Sub-page name. */
  label: string;
  /** Current page: yellow text and a glowing dot. */
  active?: boolean;
  /** Shows the small lock after the label (feature not in the plan). */
  locked?: boolean;
}

/** Side-menu sub item (`.sub-tab`): dot on the vertical line, label. Put inside a `.sub-wrap` (NavItem `group`). */
export function NavSubItem({ label, active = false, locked = false, className, href = '#', ...rest }: NavSubItemProps) {
  return (
    <a href={href} className={clsx('sub-tab', active && 'active', className)} aria-current={active ? 'page' : undefined} {...rest}>
      {active && <span className="sub-dot"></span>}
      <span className="tab-label">
        {label}
        {locked && (
          <svg className="inline-block ml-1.5 -mt-0.5 opacity-70" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-label="Not in your plan">
            <rect x="5" y="11" width="14" height="10" rx="2" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
          </svg>
        )}
      </span>
    </a>
  );
}
