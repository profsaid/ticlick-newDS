import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { IconButton } from '@/components/atoms/IconButton';
import { CountBadge } from '@/components/atoms/CountBadge';
import { SearchInput } from '@/components/atoms/SearchInput';
import { SavedViewsButton } from '@/components/organisms/SavedViewsMenu';
import type { SavedViewsButtonProps } from '@/components/organisms/SavedViewsMenu';

/**
 * Which toolbar of v1.0.0 (the three differ, so all three are kept):
 * `leads` = prototype `toolbar()` — Leads, Follow-ups and the object tables: search with `/` hint, Filter, Group by, Saved Views, Add (always drawn) and settings ·
 * `list` = `tbar()` — the list tables: the same, with an optional Add, an extra slot, an optional board toggle and a "Search..." field ·
 * `participants` = the bar inside `paxPage` — Cultural Exchange tables: search without the `/` hint, the Filter button opens a dialog, Saved Views, a Table / Kanban switch, Group by, extra slot and settings.
 */
export type TableToolbarVariant = 'leads' | 'list' | 'participants';

export interface TableToolbarProps {
  variant?: TableToolbarVariant;
  /** Search text. Omit it and the toolbar keeps the text itself (the folded search stays open while it has text). */
  query?: string;
  /** Placeholder. Default: `Search ..` (leads), `Search...` (list, participants). */
  searchPlaceholder?: string;
  onQueryChange?: (q: string) => void;
  /** Clear (x) in the search field (`leads`, `list`). */
  onClearSearch?: () => void;
  /** Number of filters set: the orange badge on the Filter button. */
  filterCount?: number;
  /** The Filter panel is open. */
  filterOpen?: boolean;
  /** Filter pressed; receives the button to anchor the panel. */
  onFilterOpen?: (anchor: HTMLElement) => void;
  /** Group by button shown (the table has groupable columns). Default `true`. */
  groupable?: boolean;
  /** Name of the column the table is grouped by; the button then reads "Grouped by <name>". */
  groupedBy?: string | null;
  onGroupOpen?: (anchor: HTMLElement) => void;
  /** The Saved Views button (state, name, handlers). `false` hides it. */
  savedViews?: SavedViewsButtonProps | false;
  /** Add button text. `leads` always draws the button (even with an empty label); `list` only when there is a label. */
  addLabel?: string;
  /** `false` hides the Add button (Follow-ups: the prototype keeps only the table settings button at the right). Default true. */
  showAdd?: boolean;
  onAdd?: () => void;
  /** Content before the Add button (an Export button, …). */
  extra?: ReactNode;
  /** `list`: the board toggle button, and whether it is on. */
  board?: boolean;
  boardOn?: boolean;
  onBoardToggle?: () => void;
  /** `participants`: the Table / Kanban switch (the Tracker has it). `undefined` = no switch. */
  layout?: 'table' | 'kanban';
  onLayoutChange?: (layout: 'table' | 'kanban') => void;
  /** Table settings (columns) button. Default `true`. */
  settings?: boolean;
  onSettings?: () => void;
  className?: string;
}

/**
 * The toolbar above a table (frozen v1.0.0, re-locked v1.2.0): search, Filter, Group by, Saved Views, the right-hand actions and the Table settings button. Three variants, as the prototype's three toolbars differ.
 *
 * v1.2.0 — it never wraps. After every render and on resize it measures itself and, when it runs out of room, compacts in up to three steps (`data-cmp` 1 · 2 · 3, `.tbx` CSS):
 * 1 the search folds to its icon (opens on click or `/`, stays open while it has text) · 2 Group by and Saved Views show only their icon · 3 Filter and the buttons on the right show only their icon.
 * A button that can be icon-only gets a tooltip with its label (`data-tip`). The selection bar is not part of this toolbar.
 */
export function TableToolbar({
  variant = 'leads', query, searchPlaceholder, onQueryChange, onClearSearch, filterCount = 0, filterOpen = false, onFilterOpen, groupable = true, groupedBy, onGroupOpen,
  savedViews = {}, addLabel = '', showAdd = true, onAdd, extra, board, boardOn, onBoardToggle, layout, onLayoutChange, settings = true, onSettings, className,
}: TableToolbarProps) {
  const root = useRef<HTMLDivElement>(null);
  const [own, setOwn] = useState('');
  const text = query ?? own;
  const [focused, setFocused] = useState(false);
  const searchOn = focused || text !== '';
  const setQuery = (v: string) => { setOwn(v); onQueryChange?.(v); };
  const clearQuery = () => { setOwn(''); onQueryChange?.(''); onClearSearch?.(); };

  /** `tbxFit`: label the buttons that can fold to an icon, then add compaction steps until the row fits. */
  const fit = useCallback(() => {
    const tb = root.current;
    if (!tb) return;
    tb.querySelectorAll<HTMLElement>('[data-act=grpMenu],button[data-act=savedViews],[data-act=filterMenu],.ml-auto .btn').forEach((b) => {
      if (!b.hasAttribute('data-tip') && !b.getAttribute('aria-label')) {
        const t = (b.textContent ?? '').trim();
        if (t) b.setAttribute('aria-label', t);
      }
      if (!b.hasAttribute('data-tip') && b.getAttribute('aria-label')) b.setAttribute('data-tip', b.getAttribute('aria-label') as string);
    });
    tb.removeAttribute('data-cmp');
    for (let lv = 1; lv <= 3 && tb.scrollWidth > tb.clientWidth + 1; lv++) tb.setAttribute('data-cmp', String(lv));
  }, []);
  useLayoutEffect(() => { fit(); });
  useEffect(() => {
    const tb = root.current;
    if (!tb || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => fit());
    ro.observe(tb);
    if (tb.parentElement) ro.observe(tb.parentElement);
    return () => ro.disconnect();
  }, [fit]);
  /** `/` opens the search (the first one on the page) — the prototype's global shortcut. */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const a = document.activeElement as HTMLElement | null;
      if (a && (a.matches('input,textarea,select') || a.isContentEditable)) return;
      if (document.querySelector('.overlay')) return;
      const inp = root.current?.querySelector<HTMLInputElement>('.tbx-s input');
      if (inp && document.querySelector('[data-q]') === inp) { e.preventDefault(); inp.focus(); inp.select(); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
  /** Folded search: a click on its icon opens it. */
  const onRootClick = (e: ReactMouseEvent) => {
    const sp = (e.target as HTMLElement).closest?.('.tbx[data-cmp] .tbx-s:not(.tbx-on)>span');
    if (sp) sp.querySelector('input')?.focus();
  };
  const searchProps = { 'data-q': variant, onFocus: () => setFocused(true), onBlur: () => setFocused(false) };
  const searchCls = clsx('tbx-s', searchOn && 'tbx-on');
  const ph = searchPlaceholder ?? (variant === 'leads' ? 'Search ..' : 'Search...');
  const pax = variant === 'participants';
  const filterBtn = (
    <button
      type="button" data-act={pax ? 'cfPanel' : 'filterMenu'} aria-haspopup={pax ? 'dialog' : 'menu'} aria-expanded={filterOpen} onClick={(e) => onFilterOpen?.(e.currentTarget)}
      className="h-full shrink-0 px-3 border-l border-primary-200 bg-primary-50 hover:bg-primary-100 flex items-center gap-2 text-sm font-medium text-grey-900"
    >
      <Icon name="v:filterQ" size={20} color="var(--c-secondary-1000)" />Filter<CountBadge variant="filter" count={filterCount} />
    </button>
  );
  const search = pax ? (
    <div className={clsx('flex items-center h-10 flex-1 min-w-[240px] max-w-[360px] rounded-xl border border-primary-200 overflow-hidden bg-app-input focus-within:border-primary-1000', searchCls)}>
      <span className="flex items-center gap-2 flex-1 min-w-0 px-3 h-full">
        <Icon name="v:search" size={16} color="var(--c-grey-800)" />
        <input {...searchProps} value={text} placeholder={ph} onChange={(e) => setQuery(e.target.value)} className="w-full flex-1 min-w-0 bg-transparent border-0 p-0 text-sm text-grey-800 placeholder-grey-600 focus:ring-0 outline-none" aria-label="Search" />
      </span>
      {filterBtn}
    </div>
  ) : (
    <SearchInput {...searchProps} className={searchCls} value={text} placeholder={ph} onChange={(e) => setQuery(e.target.value)} onClear={clearQuery} trailing={filterBtn} />
  );
  const group = groupable ? (
    <button
      type="button" data-act="grpMenu" aria-haspopup="menu" aria-expanded="false" onClick={(e) => onGroupOpen?.(e.currentTarget)}
      className={clsx('h-10 px-3 shrink-0 rounded-xl border inline-flex items-center gap-2 text-sm font-medium', groupedBy ? 'border-primary-300 bg-primary-100 text-primary-1000' : 'border-primary-200 bg-white text-grey-900 hover:bg-primary-50')}
    >
      <Icon name="v:layers" size={18} color="var(--c-primary-1000)" />{groupedBy ? `Grouped by ${groupedBy}` : 'Group by'}
    </button>
  ) : null;
  const sv = savedViews === false ? null : <SavedViewsButton {...savedViews} />;
  const gear = settings ? <IconButton icon="vx:row-horizontal" iconSize={22} aria-label="Table settings" title="Table settings" onClick={onSettings} /> : null;
  const add = showAdd && (variant === 'leads' || addLabel) ? (
    <button type="button" className="btn btn-p h-10 px-4" onClick={onAdd}><Icon name="v:plus" size={18} />{addLabel}</button>
  ) : null;
  const sw = pax && layout ? (
    <span className="inline-flex p-1 rounded-xl bg-primary-50 border border-primary-100 shrink-0" role="group" aria-label="Layout">
      <button type="button" className={clsx('h-8 px-3 rounded-lg text-sm font-medium inline-flex items-center gap-1.5', layout === 'kanban' ? 'text-grey-700' : 'bg-white text-primary-1000 shadow-sm')} aria-pressed={layout === 'table'} onClick={() => onLayoutChange?.('table')}><Icon name="vx:row-vertical" size={16} />Table</button>
      <button type="button" className={clsx('h-8 px-3 rounded-lg text-sm font-medium inline-flex items-center gap-1.5', layout === 'kanban' ? 'bg-white text-primary-1000 shadow-sm' : 'text-grey-700')} aria-pressed={layout === 'kanban'} onClick={() => onLayoutChange?.('kanban')}><Icon name="tc:pipeline" size={16} />Kanban</button>
    </span>
  ) : null;
  return (
    <div ref={root} data-v1="" className={clsx('p-4 flex items-center gap-3 tbx', className)} onClick={onRootClick}>
      {search}
      {pax ? <>{sv}{sw}{group}</> : variant === 'list' ? <>{group}{sv}</> : <>{group}{sv}</>}
      <div className="ml-auto flex items-center gap-3 shrink-0">
        {pax ? extra : <>{extra}{add}{variant === 'list' && board ? <IconButton icon="v:layers" iconColor="var(--c-primary-1000)" active={boardOn} aria-pressed={!!boardOn} aria-label="Board view" onClick={onBoardToggle} /> : null}</>}
        {gear}
      </div>
    </div>
  );
}
