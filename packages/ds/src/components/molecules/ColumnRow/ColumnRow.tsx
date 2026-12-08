import type { HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { Checkbox } from '@/components/atoms/Checkbox';

export interface ColumnRowProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Name shown on this view (the renamed one when the column was renamed). */
  label: string;
  /** Original column name. When given (the column was renamed on this view) the row shows "Original: …" and a reset button. */
  original?: string;
  /** Shown in the table. Off = grey text. */
  visible?: boolean;
  /** Pinned to the left. */
  pinned?: boolean;
  /** Custom column: "Custom" tag with edit and delete buttons instead of rename. */
  custom?: boolean;
  /** The Actions column cannot be renamed. */
  noRename?: boolean;
  /** Name being edited: an input replaces the name. The host focuses and selects it (the prototype does this in script). */
  renaming?: boolean;
  /** Being dragged: faded. */
  dragging?: boolean;
  /** Drop line while another column is dragged over: above or below this row. */
  dropEdge?: 'above' | 'below';
  /** The search box has text: reordering is off (handle faded, row not draggable). */
  reorderDisabled?: boolean;
  onVisible?: (v: boolean) => void;
  onPin?: () => void;
  /** Rename pencil pressed. */
  onRename?: () => void;
  /** Rename finished (Enter / blur) with the typed name. */
  onRenameDone?: (v: string) => void;
  /** Reset the name. */
  onReset?: () => void;
  onEditCustom?: () => void;
  onDeleteCustom?: () => void;
}

const IB = 'w-8 h-8 rounded-md inline-flex items-center justify-center shrink-0';

/** Row of the Columns drawer (prototype `.col-row`): drag handle, show checkbox, name (with "Original: …" when renamed), rename / custom actions and the pin. */
export function ColumnRow({ label, original, visible = true, pinned, custom, noRename, renaming, dragging, dropEdge, reorderDisabled, onVisible, onPin, onRename, onRenameDone, onReset, onEditCustom, onDeleteCustom, className, ...rest }: ColumnRowProps) {
  const renamed = original !== undefined;
  return (
    <div className={clsx('col-row h-11 px-2 rounded-lg flex items-center gap-3 text-sm', visible ? 'text-grey-1000' : 'text-grey-500', dragging && 'dragging', dropEdge === 'above' && 'drop-a', dropEdge === 'below' && 'drop-b', className)} draggable={!reorderDisabled} {...rest}>
      <button type="button" className={clsx('drag-h w-5 h-7 inline-flex items-center justify-center text-grey-400', reorderDisabled && 'opacity-30 pointer-events-none')} aria-label={`Reorder ${label}: use arrow keys`} title="Drag to reorder">
        <svg width="12" height="16" viewBox="0 0 12 16" fill="currentColor" aria-hidden="true"><circle cx="3" cy="3" r="1.4" /><circle cx="9" cy="3" r="1.4" /><circle cx="3" cy="8" r="1.4" /><circle cx="9" cy="8" r="1.4" /><circle cx="3" cy="13" r="1.4" /><circle cx="9" cy="13" r="1.4" /></svg>
      </button>
      <Checkbox checked={visible} onChange={(e) => onVisible?.(e.target.checked)} aria-label={`Show ${label}`} />
      {renaming ? (
        <input className="flex-1 min-w-0 h-8 rounded-lg border border-primary-1000 px-2 text-sm focus:ring-0" defaultValue={label} aria-label="Column name on this view" onBlur={(e) => onRenameDone?.(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') onRenameDone?.((e.target as HTMLInputElement).value); }} />
      ) : (
        <span className="flex-1 min-w-0 leading-tight"><span className="block truncate">{label}</span>{renamed ? <span className="block truncate text-[11px] text-grey-500">Original: {original}</span> : null}</span>
      )}
      {renamed && !renaming ? (
        <button type="button" className={clsx(IB, 'text-grey-500 hover:text-primary-1000 hover:bg-primary-50')} aria-label={`Reset the name of ${label}`} data-tip="Reset name" onClick={onReset}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9.11 5.08A9.05 9.05 0 0 1 12 4.64c4.79 0 8.67 3.88 8.67 8.67S16.79 21.98 12 21.98 3.33 18.1 3.33 13.31c0-1.78.54-3.44 1.46-4.82" /><path d="M7.87 5.32 10.76 2M7.87 5.32l3.37 2.46" /></svg>
        </button>
      ) : null}
      {!custom && !noRename && !renaming ? (
        <button type="button" className={clsx(IB, 'text-grey-500 hover:text-primary-1000 hover:bg-primary-50')} aria-label={`Rename ${label} on this view`} data-tip="Rename on this view only" onClick={onRename}><Icon name="v:edit" size={16} /></button>
      ) : null}
      {custom ? (
        <>
          <span className="pill !h-5 !px-1.5 !text-[10px] bg-primary-100 text-primary-1000 shrink-0">Custom</span>
          <button type="button" className={clsx(IB, 'text-grey-500 hover:text-primary-1000 hover:bg-primary-50')} aria-label={`Edit ${label}`} data-tip="Edit column" onClick={onEditCustom}><Icon name="v:edit" size={16} /></button>
          <button type="button" className={clsx(IB, 'text-grey-500 hover:text-red-600 hover:bg-red-50')} aria-label={`Delete ${label}`} data-tip="Delete column" onClick={onDeleteCustom}><Icon name="v:trash" size={16} /></button>
        </>
      ) : null}
      <button type="button" className={clsx('w-8 h-8 rounded-md inline-flex items-center justify-center', pinned ? 'text-primary-1000 bg-primary-100' : 'text-grey-400 hover:text-grey-700 hover:bg-primary-50')} aria-pressed={!!pinned} aria-label={`${pinned ? 'Unpin' : 'Pin'} ${label}`} title={pinned ? 'Unpin' : 'Pin to the left'} onClick={onPin}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill={pinned ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 3h6l-1 6 4 3v2H6v-2l4-3-1-6zM12 14v7" /></svg>
      </button>
    </div>
  );
}
