import { Fragment, useCallback, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, MouseEvent as ReactMouseEvent, ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { Checkbox } from '@/components/atoms/Checkbox';
import { Skeleton } from '@/components/atoms/Skeleton';
import { Button } from '@/components/atoms/Button';
import { EmptyState } from '@/components/molecules/EmptyState';
import { FilterChips } from '@/components/molecules/FilterChips';
import type { FilterChipData } from '@/components/molecules/FilterChips';
import { Pager } from '@/components/molecules/Pager';
import { BulkActionBar, type BulkTable } from '@/components/organisms/BulkActionBar';
import type { BulkAction } from '@/components/organisms/BulkActionBar/BulkActionBar';
import { ColumnFilterPopover, dateFilterLabel } from '@/components/organisms/ColumnFilterPopover';
import type { ColumnFilterOption } from '@/components/organisms/ColumnFilterPopover';
import { columnTitle } from './types';
import type { DataTableColumn, RowId, TableFilters, TableRow, TableSort } from './types';

/** Today as `YYYY-MM-DD` plus `n` days (prototype `uaAdd`). */
const isoAdd = (base: string, n: number): string => {
  const d = new Date(`${base}T00:00`);
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const localToday = () => isoAdd(new Date().toISOString().slice(0, 10), 0);

/** Does a date `v` match the date filter `t` (prototype `dqOne`). */
export function dateFilterMatches(t: string, v: string, today: string): boolean {
  if (t === 'none') return !v;
  if (!v) return false;
  switch (t) {
    case 'today': return v === today;
    case 'yest': return v === isoAdd(today, -1);
    case 'l7': return v >= isoAdd(today, -6) && v <= today;
    case 'nw': return v > today && v <= isoAdd(today, 7);
    case 'l30': return v >= isoAdd(today, -29) && v <= today;
    default: break;
  }
  const [m, d] = t.split(':');
  return m === 'eq' ? v === d : m === 'lt' ? v < d : m === 'gt' ? v > d : true;
}

const ncLabel = (n: number) => (n ? `${n} note${n === 1 ? '' : 's'}` : 'No notes');
const plain = (x: unknown) => String(x ?? '');
const cellOf = <R extends TableRow>(c: DataTableColumn<R>, r: R): string =>
  c.text ? c.text(r) : plain((r as unknown as Record<string, unknown>)[c.key]);

/** The columns in the order the table draws them: the first column, the pinned ones, the rest, Actions last; hidden columns removed (the first column and Actions cannot be hidden). Prototype `tableHtml`. */
export function arrangeColumns<R extends TableRow>(all: DataTableColumn<R>[]): DataTableColumn<R>[] {
  const first = all[0];
  let cols = all.filter((c) => !c.hidden || c.key === 'act' || c === first);
  const pinned = cols.filter((c) => c !== first && c.pinned && c.key !== 'act');
  if (pinned.length) cols = [first, ...pinned, ...cols.filter((c) => c !== first && !pinned.includes(c))].filter(Boolean);
  const act = cols.find((c) => c.key === 'act');
  if (act && cols[cols.length - 1] !== act) cols = [...cols.filter((c) => c !== act), act];
  return cols;
}

/** Controlled value with a local fallback: pass the prop to control it, omit it for local state. */
function useControl<T>(value: T | undefined, initial: T, onChange?: (v: T) => void): [T, (v: T) => void] {
  const [local, setLocal] = useState<T>(initial);
  const v = value === undefined ? local : value;
  const set = (n: T) => { setLocal(n); onChange?.(n); };
  return [v, set];
}

export interface DataTableProps<R extends TableRow = TableRow> {
  /** Columns in table order. Column 0 is the sticky name column; the one with key `act` is the Actions column. */
  columns: DataTableColumn<R>[];
  /** The rows (already searched; the table sorts, filters by column, groups and pages them). */
  rows: R[];
  /** `full` = a card with the toolbar slot above the table (`np-tcard`) · `compact` = a card without a toolbar (`tbl-compact`, tables in cards and profile tabs) · `bare` = the table only (profile tables). */
  variant?: 'full' | 'compact' | 'bare' | 'page';
  /** `full`: the toolbar (a `TableToolbar`). */
  toolbar?: ReactNode;
  /** Extra classes on the card / outermost element. */
  className?: string;
  /** Class on every row (prototype `rowCls`, e.g. `clickable`). */
  rowClassName?: string;
  /** A row that can't be chosen (its checkbox is disabled, greyed, with a tooltip) — the Assign placements drawer. */
  rowState?: (row: R) => { disabled?: boolean; tip?: string; className?: string } | undefined;
  /** The header checkbox never shows the dash, and stays ticked after "select all" even when some rows can't be chosen (the Assign placements drawer, as the prototype draws it). */
  plainSelectAll?: boolean;
  /** `full`: a capture click on the card (the list pages answer their sample buttons there, with no wrapper around the card: `.tbl-page>.card:last-child`). */
  onClickCapture?: (e: ReactMouseEvent<HTMLDivElement>) => void;
  /** Sort state. Omit for local state. */
  sort?: TableSort;
  onSortChange?: (sort: TableSort) => void;
  /** Column filters (see `TableFilters`). Omit for local state. */
  filters?: TableFilters;
  onFiltersChange?: (filters: TableFilters) => void;
  /** Chosen row ids. Omit for local state. */
  selection?: RowId[];
  onSelectionChange?: (ids: RowId[]) => void;
  /** Column key the rows are grouped by (`null` = not grouped). Omit for local state. */
  groupBy?: string | null;
  onGroupByChange?: (key: string | null) => void;
  /** Collapsed groups. Omit for local state. */
  collapsedGroups?: string[];
  onCollapsedGroupsChange?: (groups: string[]) => void;
  /** Current page (1-based). Omit for local state. */
  page?: number;
  onPageChange?: (page: number) => void;
  /** Rows per page. Omit for local state (25). */
  pageSize?: number;
  onPageSizeChange?: (size: number) => void;
  /** Row drawn as open in the side panel (`pv-on`). Omit for local state (a row click opens it). */
  openRowId?: RowId | null;
  onOpenRowChange?: (id: RowId | null) => void;
  /** Column widths set by dragging a header's resize handle, by column key. Omit for local state. */
  columnWidths?: Record<string, number>;
  onColumnWidthsChange?: (widths: Record<string, number>) => void;
  /** A row was clicked (not a control inside it). */
  onRowClick?: (row: R) => void;
  /** The rows the table lists (after search, filters and sort, before paging); called when they change. Hosts use it for Previous / Next in a side panel. */
  onViewRows?: (rows: R[]) => void;
  /** Sub-rows drawn under a row (`tr.sa-sub`): return the content of the one cell that spans the table, or `null` for none. */
  renderSubRows?: (row: R, colSpan: number) => ReactNode;
  /** Skeleton rows instead of data. */
  loading?: boolean;
  /** The search box text, for the "No results" empty state. */
  query?: string;
  /** Clear search pressed in the empty state. */
  onClearSearch?: () => void;
  /** Tags of filters set outside the column headers (the Filter panel); shown with the column filters' tags. */
  extraChips?: FilterChipData[];
  /** Rows the host's own filters keep (the Filter panel fields with no column); applied before the column filters. */
  rowFilter?: (row: R) => boolean;
  /** Remove an `extraChips` tag. */
  onRemoveChip?: (id: string) => void;
  /** Clear Selection / Clear filters pressed. Column filters are cleared by the table itself; this also lets the host clear its own. */
  onClearFilters?: () => void;
  /** The bar drawn while rows are chosen. Default: a `BulkActionBar`. `false` = none. */
  bulkBar?: ReactNode | false;
  /** More buttons of the default bar, given the chosen rows. */
  bulkExtra?: (ids: RowId[], clear: () => void) => ReactNode;
  /** Which table the default bulk bar belongs to (picks its actions, e.g. Stage on the Tracker). */
  bulkTable?: BulkTable;
  /** Every chosen row is archived: the default bar says Unarchive. */
  bulkAllArchived?: boolean;
  /** A bulk bar button was pressed: the action, the chosen rows and a way to clear the choice. */
  onBulkAction?: (action: BulkAction, ids: RowId[], clear: () => void) => void;
  /** Pager under the table. `false` hides it. Default `true`. */
  pager?: boolean;
  /** Today (`YYYY-MM-DD`) for the date filters. Default: the real today. */
  today?: string;
  /** Called when a column's funnel is pressed and the table opens its filter. For hosts that draw their own popover. */
  onColumnFilterOpen?: (key: string, anchor: HTMLElement) => void;
}

const SORT_CYCLE = (s: TableSort, key: string): TableSort => (s.key === key ? (s.dir === 1 ? { key, dir: -1 } : { key: null, dir: 1 }) : { key, dir: 1 });

/** Header cell text width the table needs at least (prototype `cwMin`). */
const cwMin = <R extends TableRow>(c: DataTableColumn<R>) => {
  if (c.key === 'act') return 0;
  const t = columnTitle(c).replace('…', '').trim();
  return Math.ceil(t.length * 7.6 + 22 + (c.sortable ? 18 : 0) + 24 + 32);
};

/**
 * The Ticlick table (frozen v1.0.0, prototype `tableHtml`, `objTbl`, `npTbl`): header with type icon, sort, column funnel and resize handle; a select column whose row number turns
 * into a checkbox on hover; row states (hover, selected, duplicate, archived, open in the side panel); sticky first, pinned and Actions columns with edge shadows; group rows; sub-rows;
 * empty states; loading rows; the pager and the bulk bar. Every piece of state is controlled when its prop is given and local otherwise.
 */
export function DataTable<R extends TableRow = TableRow>({
  columns, rows, variant = 'full', toolbar, className, rowClassName, rowState, plainSelectAll, onClickCapture,
  sort: sortProp, onSortChange, filters: filtersProp, onFiltersChange, selection: selProp, onSelectionChange,
  groupBy: groupProp, onGroupByChange, collapsedGroups: colProp, onCollapsedGroupsChange, page: pageProp, onPageChange, pageSize: sizeProp, onPageSizeChange,
  openRowId: openProp, onOpenRowChange, columnWidths: wProp, onColumnWidthsChange, onRowClick, onViewRows, renderSubRows, loading = false, query = '', onClearSearch,
  extraChips = [], rowFilter, onRemoveChip, onClearFilters, bulkBar, bulkExtra, bulkTable, bulkAllArchived, onBulkAction, pager = true, today, onColumnFilterOpen,
}: DataTableProps<R>) {
  const [sort, setSort] = useControl<TableSort>(sortProp, { key: null, dir: 1 }, onSortChange);
  const [filters, setFilters] = useControl<TableFilters>(filtersProp, {}, onFiltersChange);
  const [selection, setSelection] = useControl<RowId[]>(selProp, [], onSelectionChange);
  const [groupBy] = useControl<string | null>(groupProp, null, onGroupByChange);
  const [collapsed, setCollapsed] = useControl<string[]>(colProp, [], onCollapsedGroupsChange);
  const [page, setPage] = useControl<number>(pageProp, 1, onPageChange);
  const [pageSize, setPageSize] = useControl<number>(sizeProp, 25, onPageSizeChange);
  const [openId, setOpenId] = useControl<RowId | null>(openProp, null, onOpenRowChange);
  const [widths, setWidths] = useControl<Record<string, number>>(wProp, {}, onColumnWidthsChange);
  const [pop, setPop] = useState<{ key: string; anchor: HTMLElement } | null>(null);
  const [drag, setDrag] = useState<Record<string, number> | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const tbl = useRef<HTMLTableElement>(null);
  const T = today ?? localToday();

  // the v1.0.0 table is the "new" table style: its rules are scoped to `body.tnew`
  useLayoutEffect(() => {
    document.body.classList.add('tnew');
    return () => document.body.classList.remove('tnew');
  }, []);

  const cols = useMemo(() => arrangeColumns(columns), [columns]);
  const colOf = (key: string) => columns.find((c) => c.key === key);

  // column filters
  const filtered = useMemo(() => {
    const act = Object.entries(filters).filter(([, v]) => v && v.length);
    const base = rowFilter ? rows.filter(rowFilter) : rows;
    if (!act.length) return base;
    return base.filter((r) => act.every(([fk, set]) => {
      const kind = fk[0] === '@' || fk[0] === '#' ? fk[0] : '';
      const c = colOf(kind ? fk.slice(1) : fk);
      if (!c) return true;
      const f = c.filter;
      if (f && f.kind === 'statusHost') return kind === '#' ? (f.rowHosts as (x: R) => string[])(r).some((h) => set.includes(h)) : set.includes((f.status as (x: R) => string)(r));
      if (f && f.kind === 'statusDate') {
        if (kind === '@') { const d = (f.date as (x: R) => string)(r); return set[0] === 'none' ? !d : dateFilterMatches(set[0], d, T); }
        return set.includes((f.status as (x: R) => string)(r));
      }
      if (kind === '@') {
        const get = f && f.kind !== 'choice' ? (f.kind === 'date' ? (f.date as (x: R) => string)(r) : ((f.dates as (x: R) => string[])(r)[0] ?? '')) : '';
        const dates = f && f.kind === 'notes' ? (f.dates as (x: R) => string[])(r) : [get];
        const t = set[0];
        return t === 'none' ? !dates.some(Boolean) : dates.some((d) => dateFilterMatches(t, d, T));
      }
      if (kind === '#') return f && f.kind === 'notes' ? set.includes(ncLabel((f.count as (x: R) => number)(r))) : true;
      const vals = f && f.kind === 'choice' && f.values ? (f.values as (x: R) => string[])(r) : [cellOf(c, r)];
      const ok = vals.filter((v) => v && v !== '—');
      return ok.length ? ok.some((v) => set.includes(v)) : set.includes('__none');
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, filters, columns, T, rowFilter]);

  // sort
  const sorted = useMemo(() => {
    if (!sort.key) return filtered;
    const c = colOf(sort.key);
    if (!c) return filtered;
    const val = (r: R) => String(c.sortValue ? c.sortValue(r) : cellOf(c, r));
    return [...filtered].sort((a, b) => val(a).localeCompare(val(b), undefined, { numeric: true }) * sort.dir);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtered, sort, columns]);

  const viewRef = useRef(onViewRows); viewRef.current = onViewRows;
  const viewKey = useRef<string | null>(null);
  useLayoutEffect(() => { const k = sorted.map((r) => String(r.id)).join('\u0001'); if (k !== viewKey.current) { viewKey.current = k; viewRef.current?.(sorted); } }, [sorted]) /* only when the listed rows really changed: the caller's state update re-renders the table */;

  // groups: a row goes under each of its values
  const gcol = groupBy ? colOf(groupBy) : undefined;
  const groupPairs = useMemo(() => {
    if (!gcol || !sorted.length) return null;
    const pairs: [R, string][] = [];
    sorted.forEach((r) => (gcol.groupValues ? gcol.groupValues(r) : [cellOf(gcol, r) || 'None']).forEach((g) => pairs.push([r, g])));
    const ord = new Map<string, number>();
    (gcol.groupOrder ?? []).forEach((g) => ord.set(g, ord.size));
    pairs.forEach(([, g]) => { if (!ord.has(g)) ord.set(g, ord.size); });
    return pairs.sort((a, b) => (ord.get(a[1]) ?? 0) - (ord.get(b[1]) ?? 0));
  }, [gcol, sorted]);
  const groupTotals = useMemo(() => {
    const m = new Map<string, number>();
    groupPairs?.forEach(([, g]) => m.set(g, (m.get(g) ?? 0) + 1));
    return m;
  }, [groupPairs]);

  const nTot = groupPairs ? groupPairs.length : sorted.length;
  const pages = Math.max(1, Math.ceil(nTot / pageSize));
  const pg = Math.min(page, pages);
  const start = (pg - 1) * pageSize;

  // widths
  const eff = { ...widths, ...(drag ?? {}) };
  const cw = (c: DataTableColumn<R>) => eff[c.key] ?? Math.max(c.width ?? (c.key === 'act' ? 130 : /name|program|school|major/i.test(c.key) ? 220 : 160), cwMin(c));
  const minW = 56 + cols.reduce((a, c) => a + cw(c), 0);
  const stk2 = cols.length > 3 && cols[0].key !== 'act';
  const sel = new Set(selection);
  const all = sorted.length > 0 && sorted.every((r) => sel.has(r.id));
  const some = sorted.some((r) => sel.has(r.id));
  const selKey = (ids: RowId[]) => ids.map(String).sort().join();
  const [held, setHeld] = useState<string | null>(null) /* `plainSelectAll`: the selection the header click produced */;
  const headOn = all || (!!plainSelectAll && held === selKey(selection));

  // pinned columns: sticky `left` from each pinned header's offset (prototype `pinLayout`), edge shadows on scroll (`tblShadows`).
  // One scoped style rule per pinned column (same values as the prototype's inline styles) instead of writing every cell: only the header offsets are read.
  const pinId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const [pinCss, setPinCss] = useState('');
  useLayoutEffect(() => {
    const t = tbl.current;
    if (!t) return;
    const ths = [...t.querySelectorAll<HTMLElement>(':scope>thead>tr>th[data-pin]')];
    const T = `table[data-pt="${pinId}"]>*>tr>`;
    let css = '';
    let last = 0;
    ths.forEach((th) => {
      const i = [...(th.parentNode as HTMLElement).children].indexOf(th) + 1;
      css += `${T}*:nth-child(${i}){position:sticky!important;left:${th.offsetLeft}px!important;z-index:2!important}${T}th:nth-child(${i}){z-index:5!important}`;
      last = i;
    });
    if (last) css += `${T}*:nth-child(${last}){box-shadow:8px 0 10px -8px rgb(var(--c-grey-1000-rgb) / .18)}`;
    if (css !== pinCss) setPinCss(css);
  });
  const shadows = useCallback(() => {
    const w = wrap.current;
    if (!w) return;
    w.classList.toggle('sl', w.scrollLeft > 0);
    w.classList.toggle('sr', w.scrollLeft + w.clientWidth < w.scrollWidth - 1);
  }, []);
  useLayoutEffect(() => {
    shadows();
    const w = wrap.current;
    if (!w || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(shadows);
    ro.observe(w);
    return () => ro.disconnect();
  }, [shadows, minW, rows.length]);

  const setFilter = (k: string, v: string[]) => {
    const n = { ...filters };
    if (v.length) n[k] = v; else delete n[k];
    setFilters(n);
    setPage(1);
  };
  const filterOn = (c: DataTableColumn<R>) => (filters[c.key]?.length || filters[`@${c.key}`]?.length || filters[`#${c.key}`]?.length) ?? 0;

  // column filter popover contents
  const popCol = pop ? colOf(pop.key) : undefined;
  const popEl = (() => {
    if (!pop || !popCol) return null;
    const f = popCol.filter;
    const close = () => setPop(null);
    const title = columnTitle(popCol);
    if (f && f.kind === 'date') {
      const none = rows.filter((r) => !(f.date as (x: R) => string)(r)).length;
      return <ColumnFilterPopover variant="date" title={title} anchor={pop.anchor} onClose={close} date={filters[`@${popCol.key}`]?.[0] ?? ''} onDateChange={(v) => setFilter(`@${popCol.key}`, v ? [v] : [])} noDateCount={none} />;
    }
    if (f && f.kind === 'statusDate') {
      const cnt = new Map<string, number>(f.options.map((v) => [v, 0]));
      rows.forEach((r) => { const v = (f.status as (x: R) => string)(r); cnt.set(v, (cnt.get(v) ?? 0) + 1); });
      return (
        <ColumnFilterPopover
          variant="statusDate" title={title} listLabel={f.label} anchor={pop.anchor} onClose={close} options={[...cnt].map(([value, count]) => ({ value, count }))}
          noDateCount={rows.filter((r) => !(f.date as (x: R) => string)(r)).length} date={filters[`@${popCol.key}`]?.[0] ?? ''} onDateChange={(v) => setFilter(`@${popCol.key}`, v ? [v] : [])}
          selected={filters[popCol.key] ?? []} onSelectedChange={(v) => setFilter(popCol.key, v)}
        />
      );
    }
    if (f && f.kind === 'statusHost') {
      const sc = new Map<string, number>(f.statuses.map((v) => [v, 0])), hc = new Map<string, number>(f.hosts().map((v) => [v, 0]));
      rows.forEach((r) => { const s = (f.status as (x: R) => string)(r); sc.set(s, (sc.get(s) ?? 0) + 1); (f.rowHosts as (x: R) => string[])(r).forEach((h) => hc.set(h, (hc.get(h) ?? 0) + 1)); });
      return (
        <ColumnFilterPopover
          variant="statusHost" title={title} anchor={pop.anchor} onClose={close} options={[...sc].map(([value, count]) => ({ value, count }))} selected={filters[popCol.key] ?? []} onSelectedChange={(v) => setFilter(popCol.key, v)}
          hosts={[...hc].map(([value, count]) => ({ value, count }))} hostsSelected={filters[`#${popCol.key}`] ?? []} onHostsSelectedChange={(v) => setFilter(`#${popCol.key}`, v)}
          onClear={() => { const n = { ...filters }; delete n[popCol.key]; delete n[`#${popCol.key}`]; setFilters(n); setPage(1); close(); }}
        />
      );
    }
    if (f && f.kind === 'notes') {
      const dates = f.dates as (x: R) => string[];
      const count = f.count as (x: R) => number;
      const none = rows.filter((r) => !dates(r).length).length;
      const counts = [...new Set(rows.map(count))].sort((a, b) => a - b);
      return (
        <ColumnFilterPopover
          variant="notes" title={title} anchor={pop.anchor} onClose={close} noDateCount={none} noteCounts={counts}
          date={filters[`@${popCol.key}`]?.[0] ?? ''} onDateChange={(v) => setFilter(`@${popCol.key}`, v ? [v] : [])}
          noteSelected={filters[`#${popCol.key}`] ?? []} onNoteSelectedChange={(v) => setFilter(`#${popCol.key}`, v)}
        />
      );
    }
    const cnt = new Map<string, number>();
    const fixed = f && f.kind === 'choice' && f.options ? f.options : null;
    fixed?.forEach((v) => cnt.set(v, 0));
    rows.forEach((r) => {
      const vals = f && f.kind === 'choice' && f.values ? (f.values as (x: R) => string[])(r) : [cellOf(popCol, r)];
      const ok = vals.filter((v) => v && v !== '—');
      if (!ok.length) cnt.set('__none', (cnt.get('__none') ?? 0) + 1);
      ok.forEach((v) => cnt.set(v, (cnt.get(v) ?? 0) + 1));
    });
    const options: ColumnFilterOption[] = [...cnt].filter(([v]) => v !== '__none').sort((a, b) => (fixed ? 0 : b[1] - a[1])).slice(0, 200).map(([value, count]) => ({ value, count }));
    return <ColumnFilterPopover title={title} anchor={pop.anchor} onClose={close} options={options} noneCount={cnt.get('__none') ?? 0} selected={filters[popCol.key] ?? []} onSelectedChange={(v) => setFilter(popCol.key, v)} />;
  })();

  // filter tags
  const chips: FilterChipData[] = [
    ...Object.entries(filters).filter(([k, v]) => v.length && !k.startsWith('x:') /* `x:` = Filter panel fields with no column: the host sends their tags in `extraChips` */).map(([k, v]) => {
      const c = colOf(k.replace(/^[@#]/, ''));
      const l = c ? columnTitle(c) : k.replace(/^[@#]/, '');
      return { id: k, label: k[0] === '#' ? (c?.filter && c.filter.kind === 'statusHost' ? 'Host company' : `${l} · notes`) : l, values: v.map((x) => (x === '__none' ? (k[0] === '@' ? 'No date' : 'None') : k[0] === '@' ? dateFilterLabel(x) : x)) };
    }),
    ...extraChips,
  ];
  const isFiltered = !!query.trim() || chips.length > 0;

  // resize handle
  const startResize = (e: ReactMouseEvent, c: DataTableColumn<R>) => {
    e.preventDefault();
    e.stopPropagation();
    const th = (e.currentTarget as HTMLElement).closest('th') as HTMLElement;
    const x0 = e.clientX;
    const w0 = th.getBoundingClientRect().width;
    let nw = w0;
    document.body.classList.add('col-resizing');
    const move = (ev: MouseEvent) => { nw = Math.max(80, Math.round(w0 + ev.clientX - x0)); setDrag({ [c.key]: nw }); };
    const up = () => {
      document.removeEventListener('mousemove', move);
      document.removeEventListener('mouseup', up);
      document.body.classList.remove('col-resizing');
      setDrag(null);
      if (nw !== w0) setWidths({ ...widths, [c.key]: nw });
    };
    document.addEventListener('mousemove', move);
    document.addEventListener('mouseup', up);
  };

  const rowNode = (r: R, n: number): ReactNode => {
    const on = sel.has(r.id);
    const rs = rowState?.(r);
    return (
      <Fragment key={`${r.id}-${n}`}>
        <tr
          data-id={r.id}
          className={clsx(on && 'sel', r.dup && 'dup', r.archived && 'arch', openId === r.id && 'pv-on', rowClassName, rs?.className)}
          {...(rs?.tip ? { 'data-tip': rs.tip } : {})}
          onClick={(e) => {
            if ((e.target as HTMLElement).closest('button,a,input,label,[role=button]')) return;
            setOpenId(r.id);
            onRowClick?.(r);
          }}
        >
          <td style={{ padding: '0 0 0 20px' }}>
            <span className="rnum">{n}</span>
            <Checkbox checked={on} disabled={rs?.disabled} onChange={(e) => setSelection(e.target.checked ? [...selection, r.id] : selection.filter((x) => x !== r.id))} onClick={(e) => e.stopPropagation()} aria-label="Select row" />
          </td>
          {cols.map((c, j) => {
            const copy = c.copy?.(r);
            return (
              <td key={c.key} className={clsx(j === 0 && 'nm-td', copy && 'copy-td')} {...(c.pinned && j > 0 && c.key !== 'act' ? { 'data-pin': c.key } : {})} {...(copy ? { 'data-copy': copy, 'data-cl': 'Email', title: 'Click to copy' } : {})}>
                {c.render(r, n)}
              </td>
            );
          })}
        </tr>
        {renderSubRows?.(r, cols.length + 1)}
      </Fragment>
    );
  };

  let body: ReactNode;
  if (loading) {
    body = Array.from({ length: 6 }, (_, k) => (
      <tr key={k} className="sk">
        <td style={{ padding: '0 0 0 20px' }}><Skeleton className="inline-block w-[18px] h-[18px]" /></td>
        {cols.map((c, i) => (
          <td key={c.key}>
            <Skeleton className="block h-3.5" style={{ width: `${i === 0 ? 70 : 40 + ((i * 23) % 45)}%` }} />
            {i === 0 ? <Skeleton className="block h-2.5 w-[40%] mt-1.5" /> : null}
          </td>
        ))}
      </tr>
    ));
  } else if (!groupPairs) {
    body = sorted.slice(start, start + pageSize).map((r, i) => rowNode(r, start + i + 1));
  } else {
    const shown = groupPairs.slice(start, start + pageSize);
    const groups = new Map<string, R[]>();
    shown.forEach(([r, g]) => { if (!groups.has(g)) groups.set(g, []); groups.get(g)!.push(r); });
    let n = 0;
    body = [...groups].map(([g, rs]) => {
      const closed = collapsed.includes(g);
      const label = gcol?.groupLabel ? gcol.groupLabel(g) : (g || 'None');
      const rowsOut = closed ? (n += rs.length, null) : rs.map((r) => rowNode(r, start + (++n)));
      return (
        <Fragment key={g}>
          <tr className="grp">
            <td colSpan={cols.length + 1}>
              <button type="button" className="inline-flex items-center gap-2 text-sm font-semibold text-grey-1000" aria-expanded={!closed} onClick={() => setCollapsed(closed ? collapsed.filter((x) => x !== g) : [...collapsed, g])}>
                <span style={{ display: 'inline-flex', transition: 'transform 150ms', transform: `rotate(${closed ? -90 : 0}deg)` }}><Icon name="v:chevD" size={16} /></span>
                {label}<span className="font-normal text-grey-500">· {groupTotals.get(g)}</span>
              </button>
            </td>
          </tr>
          {rowsOut}
        </Fragment>
      );
    });
  }

  const clearFilters = () => { setFilters({}); setPage(1); onClearFilters?.(); };
  const qq = query.trim();
  const empty = isFiltered ? (
    <EmptyState
      table icon="v:search" size="lg"
      title={qq ? `No results for “${qq}”` : 'No records match these filters'}
      description={qq ? (chips.length ? 'Check the spelling, or clear the filters — they are on too.' : 'Check the spelling or try another word.') : 'Change or clear the filters to see more.'}
      actions={<div className="flex gap-2 mt-2">{qq ? <Button variant="white" onClick={onClearSearch}>Clear search</Button> : null}{chips.length ? <Button variant="white" onClick={clearFilters}>Clear filters</Button> : null}</div>}
    />
  ) : (
    <EmptyState className="fade-in" size="lg" icon="v:note" title="Nothing here yet" description="Records added to this list will appear here." />
  );

  const table = (
    <>
      <FilterChips data-v1="" filters={chips} onRemove={(id) => { if (extraChips.some((c) => c.id === id)) onRemoveChip?.(id); else setFilter(id, []); }} onClearAll={clearFilters} />
      <div data-v1="" className="tbl-wrap" data-tw ref={wrap} onScroll={shadows}>
        {pinCss ? <style>{pinCss}</style> : null}
        <table ref={tbl} data-pt={pinId} className={clsx('tbl', stk2 && 'stk2')} style={{ minWidth: minW } as CSSProperties}>
          <colgroup><col style={{ width: 56 }} />{cols.map((c) => <col key={c.key} style={{ width: cw(c) }} />)}</colgroup>
          <thead>
            <tr>
              <th style={{ padding: '0 0 0 20px' }}>
                <Checkbox checked={headOn} indeterminate={!plainSelectAll && some && !all} onChange={(e) => { const next = e.target.checked ? [...new Set([...selection, ...sorted.filter((r) => !rowState?.(r)?.disabled).map((r) => r.id)])] : selection.filter((id) => !sorted.some((r) => r.id === id)); setHeld(e.target.checked ? selKey(next) : null); setSelection(next); }} aria-label="Select all" />
              </th>
              {cols.map((c, j) => {
                const ico = c.icon && c.key !== 'act' ? <span className="hico shrink-0" data-i={c.icon}><Icon name={c.icon} size={16} /></span> : null;
                const isSorted = sort.key === c.key;
                const on = filterOn(c);
                return (
                  <th key={c.key} {...(c.pinned && j > 0 && c.key !== 'act' ? { 'data-pin': c.key } : {})} aria-sort={c.sortable ? (isSorted ? (sort.dir > 0 ? 'ascending' : 'descending') : 'none') : undefined}>
                    <div className="th-in">
                      {c.sortable ? (
                        <button type="button" className="flex items-center justify-between w-full gap-1" aria-label={`Sort by ${columnTitle(c)}`} onClick={() => { setSort(SORT_CYCLE(sort, c.key)); }}>
                          <span className="flex items-center gap-1.5 min-w-0">{ico}<span className="cell">{c.label}</span></span>
                          <span className={clsx('sorti shrink-0 text-grey-500', isSorted && 'on')} style={isSorted && sort.dir < 0 ? { transform: 'scaleY(-1)' } : undefined}><Icon name="v:sort" size={16} /></span>
                        </button>
                      ) : (
                        <span className="flex items-center gap-1.5 min-w-0">{ico}<span className="cell">{c.label}</span></span>
                      )}
                      {j > 0 && c.key !== 'act' && c.filter !== false ? (
                        <button
                          type="button" className={clsx('colf', on > 0 && 'on')} aria-haspopup="dialog" aria-expanded={pop?.key === c.key} title="Filter"
                          aria-label={`Filter ${columnTitle(c)}${on ? ` (${on} selected)` : ''}`}
                          onClick={(e) => { e.stopPropagation(); onColumnFilterOpen?.(c.key, e.currentTarget); setPop(pop?.key === c.key ? null : { key: c.key, anchor: e.currentTarget }); }}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true"><path d="M4 5h16l-6.2 7.6V19l-3.6-1.8v-4.6L4 5z" /></svg>
                        </button>
                      ) : null}
                    </div>
                    {c.key !== 'act' ? (
                      <span
                        className="col-rz" role="separator" aria-orientation="vertical" aria-label="Resize column" title="Drag to resize · double-click to reset"
                        onMouseDown={(e) => startResize(e, c)} onClick={(e) => { e.stopPropagation(); e.preventDefault(); }}
                        onDoubleClick={() => { const n = { ...widths }; delete n[c.key]; setWidths(n); }}
                      />
                    ) : null}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>{body}</tbody>
        </table>
        {sorted.length || loading ? null : empty}
      </div>
      {loading || !pager ? null : (
        <Pager total={nTot} page={pg} pageSize={pageSize} onPageChange={setPage} onPageSizeChange={(s) => { setPageSize(s); setPage(1); }} />
      )}
      {selection.length && bulkBar !== false ? (bulkBar ?? <BulkActionBar count={selection.length} table={bulkTable} allArchived={bulkAllArchived} extra={bulkExtra?.(selection, () => setSelection([]))} onClear={() => setSelection([])} onAction={onBulkAction ? (a) => onBulkAction(a, selection, () => setSelection([])) : undefined} />) : null}
      {popEl}
    </>
  );

  /** `page` = no wrapper: the wrap, pager and bulk bar are direct children of the page card, as in the prototype's list pages (`.tbl-page>.card:last-child>.tbl-wrap`). */
  if (variant === 'page') return table;
  if (variant === 'bare') return <div data-v1="" className={className}>{table}</div>;
  if (variant === 'compact') return <div data-v1="" className={clsx('card !rounded-xl overflow-hidden tbl-compact', className)}>{table}</div>;
  return <div data-v1="" className={clsx('card !rounded-xl overflow-hidden np-tcard', className)} onClickCapture={onClickCapture}>{toolbar}{table}</div>;
}
