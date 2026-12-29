import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { InfoTip } from '@/components/atoms/InfoTip';

export interface CollapsiblePanelProps {
  /** Header text; also the base of the accessible names ("Collapse <title>"). */
  title: string;
  /** Panel body. */
  children?: ReactNode;
  /** Open state (controlled). Omit for an uncontrolled panel that starts open (`defaultOpen`). */
  open?: boolean;
  /** Starting state when uncontrolled. Default `true` (the prototype's `S.pcol` starts empty = open). */
  defaultOpen?: boolean;
  /** Open / closed changed. */
  onOpenChange?: (open: boolean) => void;
  /** A long list panel. The body does not scroll on its own: the whole side column scrolls and the open header stays at the top. */
  scroll?: boolean;
  /** Adds the search button in the header (the prototype passes `search=1` with `scroll`). */
  searchable?: boolean;
  /** Search text (controlled). `undefined` = search closed (button shown); a string = search field shown. */
  query?: string;
  /** Search opened / closed (`''` opened, `undefined` closed) or typed. */
  onQueryChange?: (query: string | undefined) => void;
  /** Help text: shows the ⓘ `InfoTip` after the title (prototype `PANEL_TIPS`). */
  tip?: string;
  className?: string;
}

/** Collapsible side panel (prototype `panel`): primary-100 header with title, optional ⓘ and search, chevron; white body that animates open. */
export function CollapsiblePanel({ title, children, open, defaultOpen = true, onOpenChange, searchable, query, onQueryChange, tip, className }: CollapsiblePanelProps) {
  const [inner, setInner] = useState(defaultOpen);
  const isOpen = open ?? inner;
  const closed = !isOpen;
  const toggle = () => { setInner(!isOpen); onOpenChange?.(!isOpen); };
  const searching = query !== undefined;
  const titleBtn = 'text-left text-sm font-medium text-grey-1000';
  return (
    <div className={clsx('mb-4', className)} data-key={`panel-${title}`}>
      <div className={clsx('h-12 rounded-t-xl bg-primary-100 px-2 flex items-center gap-1 transition-[border-radius]', closed ? 'rounded-b-xl' : 'sticky top-0 z-[3] pnl-stick')}>
        {searching ? (
          <div className="flex-1 min-w-0 h-9 rounded-lg bg-white border border-primary-200 flex items-center gap-2 px-2.5">
            <span className="text-grey-600 shrink-0"><Icon name="v:search" size={16} /></span>
            <input
              value={query}
              onChange={(e) => onQueryChange?.(e.target.value)}
              placeholder={`Search ${title.toLowerCase()}`}
              style={{ border: 0, padding: 0, height: 'auto', background: 'transparent', boxShadow: 'none', outline: 'none' }}
              className="flex-1 min-w-0 text-sm text-grey-1000"
              aria-label={`Search ${title}`}
            />
            <button type="button" className="shrink-0 text-grey-600 hover:text-grey-1000" onClick={() => onQueryChange?.(undefined)} aria-label="Close search"><Icon name="p:x" size={14} /></button>
          </div>
        ) : tip ? (
          <div className="flex-1 min-w-0 h-full flex items-center gap-1.5 pl-2">
            <button type="button" className={clsx('h-full', titleBtn)} onClick={toggle} tabIndex={-1}>{title}</button>
            <InfoTip text={tip} />
            <button type="button" className="flex-1 h-full" onClick={toggle} tabIndex={-1} aria-hidden="true" />
          </div>
        ) : (
          <button type="button" className={clsx('flex-1 h-full pl-2', titleBtn)} onClick={toggle} tabIndex={-1}>{title}</button>
        )}
        {searchable && !searching && (
          <button type="button" className="w-9 h-9 rounded-lg hover:bg-white/60 flex items-center justify-center shrink-0 text-grey-900" onClick={() => onQueryChange?.('')} aria-label={`Search ${title}`}><Icon name="v:search" size={18} /></button>
        )}
        <button type="button" className="w-9 h-9 rounded-lg hover:bg-white/60 flex items-center justify-center shrink-0" onClick={toggle} aria-expanded={!closed} aria-label={`${closed ? 'Expand' : 'Collapse'} ${title}`}>
          <span className={clsx('pcol-ch', !closed && 'open')}><Icon name="v:chevD" size={16} /></span>
        </button>
      </div>
      <div className={clsx('pcol-body', !closed && 'open')}>
        <div className="pcol-in">
          <div className="bg-white rounded-b-xl p-3 flex flex-col gap-3">{children}</div>
        </div>
      </div>
    </div>
  );
}

export interface ListPanelItem {
  /** Row name, used for the search match. */
  label: string;
  /** The row's content. */
  node: ReactNode;
}

export interface ListPanelProps extends Omit<CollapsiblePanelProps, 'children' | 'scroll' | 'searchable' | 'query' | 'onQueryChange'> {
  /** Rows; each is hidden when the search text is not in its label. */
  items: ListPanelItem[];
  /** Hint banner above the rows (`hintBox`). */
  hint?: ReactNode;
}

/** Searchable list panel (prototype `lpanel`): rows filtered by the search text, "No results" when none match. Opening the search also opens the panel; closing the panel clears the search. */
export function ListPanel({ items, hint, ...panel }: ListPanelProps) {
  const [q, setQ] = useState<string | undefined>(undefined);
  const t = (q ?? '').trim().toLowerCase();
  const none = !!t && !items.some((it) => it.label.toLowerCase().includes(t));
  /* accordion: another panel opened (controlled `open` went false) → the search of this one is gone (prototype `pSet`) */
  useEffect(() => { if (panel.open === false) setQ(undefined); }, [panel.open]);
  return (
    <CollapsiblePanel {...panel} scroll searchable query={q} onQueryChange={(v) => { setQ(v); if (v !== undefined) panel.onOpenChange?.(true); }}>
      {hint}
      {items.map((it) => (
        <div key={it.label} data-lbl={it.label.toLowerCase()} className="shrink-0" hidden={!!t && !it.label.toLowerCase().includes(t)}>{it.node}</div>
      ))}
      <div data-pempty className={clsx('text-sm text-grey-600 text-center py-6', !none && 'hidden')}>No results</div>
    </CollapsiblePanel>
  );
}

/**
 * Single-open accordion of a builder's side panels (prototype `PGROUP`, `PFIRST`, `pOpen`, `pSet`, 20 Dec):
 * opening one panel closes the others of its group; closing it leaves all closed; before the first click `first` is open.
 * Controlled with `value` / `onChange` (`undefined` = nothing chosen yet, `null` = all closed), else it keeps its own state.
 */
export function usePanelAccordion(first: string, value?: string | null, onChange?: (v: string | null) => void) {
  const [own, setOwn] = useState<string | null | undefined>(undefined);
  const controlled = onChange !== undefined;
  const cur = controlled ? value : own;
  const open = cur === undefined ? first : cur;
  const set = (v: string | null) => { if (controlled) onChange?.(v); else setOwn(v); };
  return {
    /** Props of one panel: `open` and `onOpenChange`. */
    props: (title: string) => ({ open: open === title, onOpenChange: (on: boolean) => set(on ? title : null) }),
  };
}
