import type { CSSProperties, ReactNode } from 'react';
import { Icon } from '@/components/atoms/Icon';

/** Which table the bar belongs to: it changes the buttons (prototype `bulkBar(key)`). */
export type BulkTable = 'leads' | 'ceApps' | 'ceTrack' | 'cePlace' | 'ceDocs' | 'saDocs' | 'saApps' | (string & {});

/** The buttons of the bar, as ids for `onAction`. */
export type BulkAction = 'upload' | 'assign' | 'label' | 'stage' | 'status' | 'reminder' | 'export' | 'archive' | 'delete' | 'more';

export interface BulkActionBarProps {
  /** How many rows are chosen. `0` renders nothing (as the prototype does). */
  count: number;
  /** The table: Leads adds Status and Archive, the tracker / placements / documents tables add Stage, the document tables add Upload document, tracker and placements have a "More" menu. Default: the plain set (Assign, Label, Send reminder, Export, Delete, More). */
  table?: BulkTable;
  /** Leads: every chosen lead is archived, so the button reads Unarchive. */
  allArchived?: boolean;
  /** Draw in the flow instead of fixed at the bottom of the window (docs). */
  inline?: boolean;
  /** More buttons of one table, drawn before Delete. */
  extra?: ReactNode;
  /** The x in the count pill (Clear Selection). */
  onClear?: () => void;
  /** A button was pressed. */
  onAction?: (action: BulkAction) => void;
  className?: string;
}

const ARCH = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20.5 7.27V17c0 2.5-1 3.5-3.5 3.5H7c-2.5 0-3.5-1-3.5-3.5V7.27M3 3h18v4.27H3zM9.5 12h5" /></svg>
);

/** The floating bar shown while table rows are chosen (frozen v1.0.0, prototype `bulkBar`): "n selected" pill with a clear x, then Assign, Label, Stage / Status, Send reminder, Export, Archive, Delete and More. */
export function BulkActionBar({ count, table, allArchived, extra, inline, onClear, onAction, className }: BulkActionBarProps) {
  if (!count) return null;
  const act = (a: BulkAction) => () => onAction?.(a);
  const menu = { 'aria-haspopup': 'menu' as const, 'aria-expanded': false };
  const style: CSSProperties | undefined = inline ? { position: 'static', transform: 'none', margin: '0 auto', width: 'max-content', animation: 'none' } : undefined;
  return (
    <div data-v1="" id="bulkbar" className={className} role="toolbar" aria-label="Bulk actions" style={style}>
      <span className="h-9 px-3 rounded-lg bg-primary-100 text-primary-1000 text-sm font-semibold inline-flex items-center gap-2">
        {count} selected
        <button type="button" className="text-primary-1000/70 hover:text-primary-1000" aria-label="Clear Selection" onClick={onClear}><Icon name="v:x" size={14} /></button>
      </span>
      <span className="w-px h-6 bg-primary-200 mx-1" />
      {table === 'ceDocs' || table === 'saDocs' ? <button type="button" className="bb" onClick={act('upload')}><Icon name="v:export" size={16} />Upload document</button> : null}
      <button type="button" className="bb" {...menu} onClick={act('assign')}><Icon name="vx:user-tick" size={16} />Assign</button>
      <button type="button" className="bb" {...menu} onClick={act('label')}><Icon name="vx:tag" size={16} />Label</button>
      {table === 'ceTrack' || table === 'cePlace' || table === 'ceDocs' ? (
        <button type="button" className="bb" {...menu} onClick={act('stage')}><Icon name="vx:layer" size={16} />Stage</button>
      ) : table === 'leads' ? (
        <button type="button" className="bb" {...menu} onClick={act('status')}><Icon name="vx:status" size={16} />Status</button>
      ) : null}
      <button type="button" className="bb" onClick={act('reminder')}><Icon name="v:bell" size={16} />Send reminder</button>
      <button type="button" className="bb" onClick={act('export')}><Icon name="v:export" size={16} />Export</button>
      {table === 'leads' ? <button type="button" className="bb" onClick={act('archive')}><span className="inline-flex">{ARCH}</span>{allArchived ? 'Unarchive' : 'Archive'}</button> : null}
      {extra}
      <button type="button" className="bb !text-red-600 hover:!bg-red-100" onClick={act('delete')}><Icon name="v:trash" size={16} color="var(--c-red-600)" />Delete</button>
      {table === 'ceTrack' || table === 'cePlace' ? (
        <button type="button" className="bb" {...menu} aria-label="More" data-tip="More" onClick={act('more')}><Icon name="v:kebab" size={16} /></button>
      ) : (
        <button type="button" className="bb" aria-label="More" onClick={act('more')}><Icon name="v:kebab" size={16} /></button>
      )}
    </div>
  );
}
