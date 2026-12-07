import type { HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';

export interface SavedViewRowProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  /** View name. */
  name: string;
  /** `system` = built-in view (tag "System", pin sets it as default) · `own` = saved by the user. */
  kind?: 'system' | 'own';
  /** This is the view in use: primary border and tint. */
  current?: boolean;
  /** Own view that opens first (default): orange pin badge. System view: the pin button is on. */
  pinned?: boolean;
  /** Own view shared with the team: blue globe badge. */
  shared?: boolean;
  /** The "more" menu of an own view is open (Edit, Delete). */
  menuOpen?: boolean;
  /** Own view being renamed: input and Save button instead of the row. */
  renaming?: boolean;
  /** Row pressed: open the view. */
  onSelect?: () => void;
  /** System view: default pin pressed. */
  onPin?: () => void;
  /** Own view: more button pressed. */
  onMore?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  /** Renaming: name typed. */
  onRename?: (v: string) => void;
  /** Renaming: Save pressed. */
  onRenameSave?: () => void;
}

const Pin = ({ filled, size = 16 }: { filled: boolean; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 17v5" />
    <path fill={filled ? 'currentColor' : 'none'} d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
  </svg>
);
const Globe = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z" /></svg>
);
/** The bookmark glyph in the rounded square (prototype `SV_ICON`). */
const ViewIcon = () => (
  <span className="vico">
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M9 3.5h8.5A2.5 2.5 0 0 1 20 6v14.2a.6.6 0 0 1-.95.5L15 17.8" fill="var(--c-primary-1000)" />
      <path d="M4 7.2A2.7 2.7 0 0 1 6.7 4.5h6.6A2.7 2.7 0 0 1 16 7.2v13a.6.6 0 0 1-.95.5L10 17.2l-5.05 3.5A.6.6 0 0 1 4 20.2v-13z" fill="var(--c-primary-500)" />
    </svg>
  </span>
);

/** Row of the saved-views list (prototype `.vrow` in `viewsPop`): system or own view, current, default pin, shared badge and a more menu. */
export function SavedViewRow({ name, kind = 'own', current, pinned, shared, menuOpen, renaming, onSelect, onPin, onMore, onEdit, onDelete, onRename, onRenameSave, className, ...rest }: SavedViewRowProps) {
  if (renaming) {
    return (
      <div className={clsx('vrow on', className)} {...rest}>
        <input className="inp !h-8 !text-sm flex-1" aria-label="Rename view" defaultValue={name} onChange={(e) => onRename?.(e.target.value)} />
        <button type="button" className="btn btn-p h-8 px-3 !text-xs" onClick={onRenameSave}>Save</button>
      </div>
    );
  }
  const open = (
    <button type="button" className="flex-1 min-w-0 flex items-center gap-2.5 text-left h-full" onClick={onSelect}><ViewIcon /><span className="truncate">{name}</span></button>
  );
  if (kind === 'system') {
    return (
      <div className={clsx('vrow', current && 'on', className)} role="menuitemradio" aria-checked={!!current} {...rest}>
        {open}
        <span className="text-[11px] text-grey-500 mr-1">System</span>
        <button type="button" className={clsx('vbadge', pinned ? 'bg-secondary-100 text-secondary-1100' : 'vpin-off text-secondary-400 hover:text-secondary-1100')} aria-pressed={!!pinned} aria-label={`${pinned ? 'Remove default' : 'Set as default'}: ${name}`} data-tip={pinned ? 'Opens first · click to remove' : 'Set as default (opens first)'} onClick={onPin}><Pin filled={!!pinned} /></button>
      </div>
    );
  }
  return (
    <div className={clsx('vrow', current && 'on', className)} role="menuitemradio" aria-checked={!!current} {...rest}>
      {open}
      {shared ? <span className="vbadge bg-blue-100 text-blue-700" data-tip="Shared with the team"><Globe /></span> : null}
      {pinned ? <span className="vbadge bg-secondary-100 text-secondary-1100" data-tip="Default view · opens first"><Pin filled size={16} /></span> : null}
      <span className="relative">
        <button type="button" className="vbadge vmore bg-grey-50 text-grey-700 hover:bg-primary-100" aria-haspopup="menu" aria-expanded={!!menuOpen} aria-label={`More for ${name}`} onClick={onMore}><Icon name="v:kebab" size={14} /></button>
        {menuOpen ? (
          <div className="vmenu" role="menu">
            <button type="button" className="opt !h-9" role="menuitem" onClick={onEdit}><Icon name="v:edit" size={16} />Edit<span className="ml-auto text-[11px] text-grey-500">Name, privacy, default</span></button>
            <button type="button" className="opt !h-9 !text-red-600" role="menuitem" onClick={onDelete}><Icon name="v:trash" size={16} color="var(--c-red-600)" />Delete</button>
          </div>
        ) : null}
      </span>
    </div>
  );
}
