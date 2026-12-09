import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import './TableToolbar.css';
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
  /** Search text. */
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
  /** Shown before the search, at the start of the toolbar (9 Dec: the CE Tracker's Exited / Pending switch). */
  leading?: ReactNode;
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
 * Keeps the toolbar on one line (v1.2.0): after every render and whenever the toolbar's size changes, tries `data-cmp` 1, 2, 3 until nothing overflows.
 * Icon-only buttons get a tooltip with their label (`data-tip`) and an `aria-label`. Works on the DOM like the prototype's `tbxFit`, so it measures the real result.
 */
function useToolbarFit(ref: React.RefObject<HTMLDivElement>) {
  const fit = () => {
    const tb = ref.current;
    if (!tb) return;
    tb.removeAttribute('data-cmp');
    for (let lv = 1; lv <= 3 && tb.scrollWidth > tb.clientWidth + 1; lv += 1) tb.setAttribute('data-cmp', String(lv));
    const lvl = Number(tb.getAttribute('data-cmp') ?? 0);
    tb.querySelectorAll<HTMLElement>('.tbx-grp,.tbx-sv,.tbx-flt,.tbx-r .btn').forEach((b) => {
      const compact = b.matches('.tbx-grp,.tbx-sv') ? lvl >= 2 : lvl >= 3;
      const label = b.getAttribute('aria-label') ?? b.textContent?.replace(/\d+$/, '').trim() ?? '';
      if (compact && label) { if (!b.hasAttribute('aria-label')) b.setAttribute('aria-label', label); b.setAttribute('data-tip', label); }
      else b.removeAttribute('data-tip');
    });
  };
  useLayoutEffect(fit);
  useEffect(() => {
    const tb = ref.current;
    if (!tb || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(fit);
    ro.observe(tb);
    if (tb.parentElement) ro.observe(tb.parentElement);
    return () => ro.disconnect();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
}

/** The toolbar above a table (frozen v1.0.0; v1.2.0 adds the one-line fit): search, Filter, Group by, Saved Views, the right-hand actions and the Table settings button. Three variants, as the prototype's three toolbars differ. */
export function TableToolbar({
  variant = 'leads', query = '', searchPlaceholder, onQueryChange, onClearSearch, filterCount = 0, filterOpen = false, onFilterOpen, groupable = true, groupedBy, onGroupOpen,
  savedViews = {}, addLabel = '', showAdd = true, onAdd, extra, leading, board, boardOn, onBoardToggle, layout, onLayoutChange, settings = true, onSettings, className,
}: TableToolbarProps) {
  const root = useRef<HTMLDivElement>(null);
  const [focused, setFocused] = useState(false);
  useToolbarFit(root);
  /* "/" opens the search (when no field has focus and no dialog is open) */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const a = document.activeElement as HTMLElement | null;
      if (a && (a.matches('input,textarea,select') || a.isContentEditable)) return;
      if (document.querySelector('.overlay,[role=dialog]')) return;
      const i = root.current?.querySelector<HTMLInputElement>('.tbx-s input');
      if (i) { e.preventDefault(); i.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
  const ph = searchPlaceholder ?? (variant === 'leads' ? 'Search ..' : 'Search...');
  const pax = variant === 'participants';
  const filterBtn = (
    <button
      type="button" aria-haspopup={pax ? 'dialog' : 'menu'} aria-expanded={filterOpen} onClick={(e) => onFilterOpen?.(e.currentTarget)}
      className="tbx-flt h-full shrink-0 px-3 border-l border-primary-200 bg-primary-50 hover:bg-primary-100 flex items-center gap-2 text-sm font-medium text-grey-900"
    >
      <Icon name="v:filterQ" size={20} color="var(--c-secondary-1000)" />Filter<CountBadge variant="filter" count={filterCount} />
    </button>
  );
  const search = pax ? (
    <div className={clsx('tbx-s flex items-center h-10 flex-1 min-w-[240px] max-w-[360px] rounded-xl border border-primary-200 overflow-hidden bg-app-input focus-within:border-primary-1000', (!!query || focused) && 'tbx-on')}>
      <span className="flex items-center gap-2 flex-1 min-w-0 px-3 h-full">
        <Icon name="v:search" size={16} color="var(--c-grey-800)" />
        <input value={query} placeholder={ph} onChange={(e) => onQueryChange?.(e.target.value)} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} className="w-full flex-1 min-w-0 bg-transparent border-0 p-0 text-sm text-grey-800 placeholder-grey-600 focus:ring-0 outline-none" aria-label="Search" />
      </span>
      {filterBtn}
    </div>
  ) : (
    <SearchInput className={clsx('tbx-s', (!!query || focused) && 'tbx-on')} value={query} placeholder={ph} onChange={(e) => onQueryChange?.(e.target.value)} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} onClear={onClearSearch} trailing={filterBtn} />
  );
  const group = groupable ? (
    <button
      type="button" aria-haspopup="menu" aria-expanded="false" onClick={(e) => onGroupOpen?.(e.currentTarget)}
      className={clsx('tbx-grp h-10 px-3 shrink-0 rounded-xl border inline-flex items-center gap-2 text-sm font-medium', groupedBy ? 'border-primary-300 bg-primary-100 text-primary-1000' : 'border-primary-200 bg-white text-grey-900 hover:bg-primary-50')}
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
    <div ref={root} data-v1="" className={clsx('tbx p-4 flex items-center gap-3', className)}>
      {leading}
      {search}
      {pax ? <>{sv}{sw}{group}</> : variant === 'list' ? <>{group}{sv}</> : <>{group}{sv}</>}
      <div className="tbx-r ml-auto flex items-center gap-3 shrink-0">
        {pax ? extra : <>{extra}{add}{variant === 'list' && board ? <IconButton icon="v:layers" iconColor="var(--c-primary-1000)" active={boardOn} aria-pressed={!!boardOn} aria-label="Board view" onClick={onBoardToggle} /> : null}</>}
        {gear}
      </div>
    </div>
  );
}
