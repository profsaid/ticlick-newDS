import type { ButtonHTMLAttributes } from 'react';
import { clsx } from 'clsx';

export interface AccountButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Initials shown in the avatar circle. */
  initials: string;
  /** User name. */
  name: string;
  /** Organization and country, e.g. `Fawry - Egypt`. */
  org: string;
  /** Account menu is open (`aria-expanded`, lighter background, chevron flips). The menu itself is DropdownMenu. */
  open?: boolean;
}

/**
 * Account block pinned to the bottom of the side menu (`#side-user`): avatar, name, organization, chevron.
 * Collapsed menu: the shell's `body.menu-collapsed` rule shows only the avatar in a 56 px button.
 */
export function AccountButton({ initials, name, org, open = false, className, ...rest }: AccountButtonProps) {
  return (
    <div id="side-user" className={clsx('shrink-0 p-4 border-t border-white/10', className)}>
      <button
        type="button"
        className="w-full h-14 px-2.5 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 flex items-center gap-3 text-left transition"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Account: ${name}, ${org}`}
        title={`${name} · ${org}`}
        {...rest}
      >
        <span className="w-10 h-10 shrink-0 rounded-full bg-primary-100 text-primary-1000 font-medium flex items-center justify-center">{initials}</span>
        <span className="tab-label flex-1 min-w-0 flex flex-col leading-tight">
          <span className="text-sm font-medium text-white truncate">{name}</span>
          <span id="side-org" className="text-xs font-medium text-secondary-1100 truncate">{org}</span>
        </span>
        <span className="tab-label shrink-0 text-sidemenu-body inline-flex rotate-180" data-icon="chevron" style={{ width: 16, height: 16 }}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="var(--c-grey-800)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M13.28 5.97 8.93 10.31a1.32 1.32 0 0 1-1.86 0L2.72 5.97" />
          </svg>
        </span>
      </button>
    </div>
  );
}
