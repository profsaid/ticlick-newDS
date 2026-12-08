import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { SubPageDropdown } from '@/components/molecules/SubPageDropdown';

export interface DashboardToggleProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Dashboard is visible (`on`: tinted, `aria-pressed`). */
  on?: boolean;
}

/** 36 px toggle that shows / hides the page dashboard (prototype `dashBtn`, `.dash-btn`). */
export function DashboardToggle({ on = true, className, type = 'button', ...rest }: DashboardToggleProps) {
  const label = on ? 'Hide dashboard' : 'Show dashboard';
  return (
    <button type={type} className={clsx('dash-btn', on && 'on', 'ml-1', className)} aria-pressed={on} aria-label={label} title={label} {...rest}>
      <Icon name="vx:chart" size={18} />
    </button>
  );
}

export interface PageTitleProps extends HTMLAttributes<HTMLDivElement> {
  /** Page title. */
  title: string;
  /** Icon in the 32 px tile (`vx:` / `tc:` / `tcb:` name, drawn at 18 px). */
  icon?: string;
  /** Back link target: shows the 32 px back arrow before the tile. */
  backHref?: string;
  /** Name of the page the back link goes to (accessible name / tooltip). */
  backLabel?: string;
  /** Module name: when set, the title becomes the SubPageDropdown trigger (`aria-label` uses it). */
  group?: string;
  /** Sub-page menu is open (only with `group`). */
  menuOpen?: boolean;
  /** Called when the title dropdown trigger is pressed. */
  onTitleClick?: () => void;
  /** Toolbar after the divider (`PAGE_TB`: ProgramChip, extra controls, DashboardToggle). */
  toolbar?: ReactNode;
}

/** Status-bar page title (`pageTitle`): icon tile, title (or sub-page dropdown), then an optional toolbar after a divider. */
export function PageTitle({ title, icon = 'tc:dashboard', backHref, backLabel, group, menuOpen, onTitleClick, toolbar, className, ...rest }: PageTitleProps) {
  const dd = !!group;
  return (
    <div className={clsx('flex items-center gap-2 min-w-0 flex-1 text-base whitespace-nowrap', className)} {...rest}>
      {backHref && (
        <a href={backHref} className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-grey-700 hover:bg-primary-50 shrink-0" aria-label={`Back to ${backLabel}`} title={`Back to ${backLabel}`}>
          <Icon name="v:arrowL" size={18} />
        </a>
      )}
      <span className="w-8 h-8 rounded-lg bg-primary-50 text-primary-1000 inline-flex items-center justify-center shrink-0">
        <Icon name={icon} size={18} />
      </span>
      <h1 className={clsx('text-base font-semibold text-grey-1000', dd ? 'shrink-0' : 'truncate')}>
        {dd ? <SubPageDropdown label={title} group={group} open={menuOpen} onClick={onTitleClick} /> : title}
      </h1>
      {toolbar && (
        <>
          <span className="w-px h-5 bg-primary-200 mx-2 shrink-0"></span>
          <span className="flex items-center gap-1 shrink-0">{toolbar}</span>
        </>
      )}
    </div>
  );
}
