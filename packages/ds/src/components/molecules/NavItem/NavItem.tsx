import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';

export interface NavItemProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'title'> {
  /** Menu label. */
  label: string;
  /** Icon name when inactive (outline, e.g. `tc:leads`). */
  icon: string;
  /** Icon name when active (bold, e.g. `tcb:leads`). Falls back to `icon`. */
  activeIcon?: string;
  /** Current module: yellow tint, border, yellow text. */
  active?: boolean;
  /** Group item: shows the expand chevron and holds sub items. */
  group?: boolean;
  /** Group is expanded (sub items visible, chevron up). */
  expanded?: boolean;
  /** Called by the chevron button of a group. */
  onToggle?: () => void;
  /** Sub items (NavSubItem), rendered in `.sub-wrap`. */
  children?: ReactNode;
}

/**
 * Side-menu item (`.menu-tab`), 48 px: icon + label, optional chevron and sub items.
 * Collapsed menu (76 px wide) is driven by the shell: `body.menu-collapsed` and the `#menu-tabs` container hide labels (`.tab-label`) and centre the icon.
 */
export function NavItem({ label, icon, activeIcon, active = false, group = false, expanded = false, onToggle, children, className, href = '#', ...rest }: NavItemProps) {
  const link = (
    <a
      href={href}
      className={clsx('menu-tab', active && 'active', 'flex items-center gap-2 h-12 px-3.5 rounded-xl text-sm font-medium', !active && 'text-sidemenu-body', !group && className)}
      title={label}
      aria-expanded={group ? expanded : undefined}
      {...rest}
    >
      <span className="w-5 h-5 shrink-0">
        <Icon name={active ? (activeIcon ?? icon) : icon} size={20} />
      </span>
      <span className={clsx('tab-label', group && 'flex-1 min-w-0 truncate')}>{label}</span>
      {group && (
        <button
          type="button"
          aria-expanded={expanded}
          aria-label={`${expanded ? 'Collapse' : 'Expand'} ${label}`}
          className="tab-label shrink-0 w-6 h-8 flex items-center justify-center rounded-md hover:bg-white/10"
          onClick={(e) => {
            e.preventDefault();
            onToggle?.();
          }}
        >
          <span style={{ display: 'inline-flex', transition: 'transform .2s', transform: `rotate(${expanded ? 180 : 0}deg)` }}>
            <Icon name="v:chevD" size={16} />
          </span>
        </button>
      )}
    </a>
  );
  if (!group) return link;
  return (
    <div className={className}>
      {link}
      <div className="sub-wrap mt-1" hidden={!expanded}>
        {children}
      </div>
    </div>
  );
}
