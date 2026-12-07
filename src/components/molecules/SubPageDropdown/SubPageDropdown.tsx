import type { ButtonHTMLAttributes } from 'react';
import { clsx } from 'clsx';

/** The up / down chevron pair of the title dropdown (prototype `SUBDD_ICO`). */
export function SubPageDropdownIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7.5 10.2 11.3 6.4a1 1 0 0 1 1.4 0l3.8 3.8" />
      <path d="M7.5 13.8l3.8 3.8a1 1 0 0 0 1.4 0l3.8-3.8" />
    </svg>
  );
}

export interface SubPageDropdownProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Current page name shown as the title. */
  label: string;
  /** Name of the module whose sub-pages the menu lists, used in the accessible name. */
  group: string;
  /** Menu is open (`aria-expanded`, tinted background). The list of sibling sub-pages with a tick on the current one is DropdownMenu. */
  open?: boolean;
}

/** Page title that is also a dropdown of the module's sibling sub-pages (`.subdd`). Trigger only; the menu is DropdownMenu. */
export function SubPageDropdown({ label, group, open = false, className, type = 'button', ...rest }: SubPageDropdownProps) {
  return (
    <button
      type={type}
      className={clsx('subdd', className)}
      aria-haspopup="menu"
      aria-expanded={open}
      aria-label={`${label} — switch to another ${group} page`}
      {...rest}
    >
      <span className="whitespace-nowrap">{label}</span>
      <span className="subdd-ico" aria-hidden="true">
        <SubPageDropdownIcon />
      </span>
    </button>
  );
}
