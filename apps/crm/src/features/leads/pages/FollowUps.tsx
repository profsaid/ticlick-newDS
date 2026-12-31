import { leadsTabCount } from '../leadsSeen';
import { undoToast } from '@crm/shared/toast/toast';
// Page `FollowUps` — one component per state; ../routes.ts says which one each route renders.
import { useCallback, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { ListPage } from '@/components/templates/ListPage';
import { Tabs } from '@/components/molecules/Tabs';
import { PillTabs } from '@/components/molecules/PillTabs';
import { Card } from '@/components/molecules/Card';
import { Icon } from '@/components/atoms/Icon';
import { clsx } from 'clsx';
import { ActionsCell, AssigneeCell } from '@/components/organisms/DataTable/cells';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { FOLLOWUP_COLUMNS, type FollowRow } from '@/components/organisms/DataTable/samples';
import type { DataTableColumn, TableSort } from '@/components/organisms/DataTable';
import { ResourceDataTable } from '@crm/shared/table/ResourceDataTable';
import { useResource } from '@crm/data';
import { LeadPeek } from '@crm/shared/profile/LeadPeek';
import { useRecordControls, matchExtras } from '@crm/shared/table/useRecordControls';
import { FOLLOWUPS_CONTROLS } from '@crm/shared/table/controls';
import { isoOfText } from '@crm/shared/table/cells';
import { useRecordBulk } from '@crm/shared/table/useBulkActions';
import { useColumnSettings } from '@crm/shared/table/useColumnSettings';
import { LiveNotesCell } from '@crm/shared/table/notes';
import { DeletedToast, useRowOps, wireFc, STAFF, LEAD_ST, RANKS, PROGS, LABEL_NAMES, type FcSpec } from '@crm/shared/table/fc';

/** A follow-up of the prototype's table: the columns' fields plus what the tabs and the sort need. */
type FollowFull = FollowRow & { ref: string; resolved: boolean; resolvedBy: string; resolvedAt: string; resolvedAtIso: string; fdateIso: string };
type Tab = 'Unresolved' | 'Resolved';

/** The prototype's `tRows('follow', …)`: the tab, then the search box (name, code and email). The default order is the follow-up date, oldest first (Resolved: resolved last first), unless a column sorts. */
type CardKey = 'today' | 'tom' | 'week' | 'over' | 'rtoday' | 'rweek' | 'rmonth' | 'rall';
const dayShift = (iso: string, n: number) => { const d = new Date(`${iso}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
/** Today as `YYYY-MM-DD` in the browser's time zone (prototype `T0`). */
const todayIso = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
/** Prototype `pgFollow` cards: label, colour, icon and the test each one applies. */
const cardsFor = (tab: Tab, T0: string) => tab === 'Unresolved'
  ? [
    { key: 'today' as CardKey, label: 'Today', color: '#0E9F6E', icon: 'vx:user', test: (r: FollowFull) => r.fdateIso === T0 },
    { key: 'tom' as CardKey, label: 'Tomorrow', color: '#FDBA3B', icon: 'vx:activity', test: (r: FollowFull) => r.fdateIso === dayShift(T0, 1) },
    { key: 'week' as CardKey, label: 'This Week', color: '#7C5ABB', icon: 'vx:clock', test: (r: FollowFull) => r.fdateIso >= T0 && r.fdateIso <= dayShift(T0, 7) },
    { key: 'over' as CardKey, label: 'Overdue', color: '#F05252', icon: 'vx:profile-2user', test: (r: FollowFull) => r.fdateIso < T0 },
  ]
  : [
    { key: 'rtoday' as CardKey, label: 'Resolved Today', color: '#0E9F6E', icon: 'vx:user', test: (r: FollowFull) => r.resolvedAtIso === T0 },
    { key: 'rweek' as CardKey, label: 'This Week', color: '#7C5ABB', icon: 'vx:clock', test: (r: FollowFull) => r.resolvedAtIso >= dayShift(T0, -6) },
    { key: 'rmonth' as CardKey, label: 'This Month', color: '#FDBA3B', icon: 'vx:activity', test: (r: FollowFull) => r.resolvedAtIso >= dayShift(T0, -29) },
    { key: 'rall' as CardKey, label: 'All Resolved', color: '#5B31AA', icon: 'vx:profile-2user', test: () => true },
  ];

const followsIn = (tab: Tab, query: string, only?: (r: FollowFull) => boolean, sorted?: boolean) => (rows: FollowFull[]) => {
  const q = query.trim().toLowerCase();
  const res = tab === 'Resolved';
  const list = rows.filter((r) => r.resolved === res && (!only || only(r)) && (!q || [r.name, r.ref, r.email].some((v) => v.toLowerCase().includes(q))));
  /* a column sort starts from the records' own order, not from the date order (prototype: `if(!S.sort.follow.k)`) */
  return sorted ? list : list.sort(res ? (a, b) => (a.resolvedAtIso < b.resolvedAtIso ? 1 : a.resolvedAtIso > b.resolvedAtIso ? -1 : 0) : (a, b) => (a.fdateIso < b.fdateIso ? -1 : a.fdateIso > b.fdateIso ? 1 : 0));
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** `7 Dec 2026` → `2026-12-07`, so dates sort by day and not by letters. */
const isoOf = (d: string) => { const [day, mon, year] = d.split(' '); return `${year}-${String(MONTHS.indexOf(mon) + 1).padStart(2, '0')}-${day.padStart(2, '0')}`; };

/** Editors of the follow-up cells (prototype `FC_DEF`: assigned, program, lstatus, rank, labels). */
const FU_FC: Partial<Record<string, FcSpec<FollowFull>>> = {
  assigned: { type: 'single', label: 'Assigned to', options: STAFF, search: true, noneLabel: 'Unassigned', searchPlaceholder: 'Search employees…', get: (r) => r.assigned || null, put: (r, v) => ({ ...r, assigned: (v as string) || '' }) },
  program: { type: 'single', label: 'Program', options: PROGS, get: (r) => r.program, put: (r, v) => ({ ...r, program: (v as string) || '' }) },
  lstatus: { type: 'single', label: 'Lead Status', options: LEAD_ST, get: (r) => r.lstatus, put: (r, v) => ({ ...r, lstatus: (v as string) || '' }) },
  rank: { type: 'single', label: 'Ranks', options: RANKS, search: false, get: (r) => r.rank, put: (r, v) => ({ ...r, rank: v as FollowFull['rank'] }) },
  lbl: { type: 'multi', label: 'Labels', options: LABEL_NAMES, searchPlaceholder: 'Search labels…', get: (r) => r.labels, put: (r, v) => ({ ...r, labels: (v as string[]) ?? [] }) },
};
/** Columns of the tab: Resolved has no Follow-up Status and ends with Resolved By and Resolved At (prototype `pgFollow`). */
function columnsFor(tab: Tab, act?: (r: FollowFull) => ReactNode): DataTableColumn<FollowFull>[] {
  const base = (FOLLOWUP_COLUMNS as unknown as DataTableColumn<FollowFull>[]).map((c) =>
    c.key === 'mn' ? { ...c, filter: { kind: 'notes' as const, dates: () => [] as string[], count: (r: FollowFull) => Number((r as unknown as { mn?: number }).mn ?? 0) } } /* prototype: Meetings Note filters by dates and number of notes */
    : c.key === 'fdate' || c.key === 'created' || c.key === 'upd' ? { ...c, /* the prototype compares Last Update as text; the record has no `src` for Source to sort by */ sortValue: (r: FollowFull) => (c.key === 'upd' ? r.upd : isoOf(String(r[c.key as 'fdate' | 'created']))), filter: { kind: 'date' as const, date: (r: FollowFull) => isoOfText(String(r[c.key as 'fdate' | 'created' | 'upd'])) } }
    : c.key === 'src' ? { ...c, sortValue: () => '' }
    : c.key === 'lbl' ? { ...c, filter: { kind: 'choice' as const, values: (r: FollowFull) => r.labels } }
    : c.key === 'ln' ? { ...c, filter: { kind: 'notes' as const, dates: (r: FollowFull) => (r.lnLatest ? [r.lnLatest.at] : []), count: (r: FollowFull) => r.ln } } : c);
  const wired = wireFc('followups', base, FU_FC, 'followups').map((c) => (c.key === 'act' && act ? { ...c, render: act }
    : c.key === 'ln' ? { ...c, render: (r: FollowFull) => <LiveNotesCell scope="followups" id={String(r.id)} name={r.name} count={r.ln} latest={r.lnLatest ? { on: r.lnLatest.at, by: r.lnLatest.by } : undefined} followUp={r.lnFollow ?? undefined} /> }
    : c.key === 'mn' ? { ...c, render: (r: FollowFull) => <LiveNotesCell scope="followups" id={String(r.id)} name={r.name} kind="meeting" count={r.mn} /> } : c));
  if (tab === 'Unresolved') return wired;
  const at = base.findIndex((c) => c.key === 'act');
  const extra: DataTableColumn<FollowFull>[] = [
    { key: 'resolvedBy', label: 'Resolved By', width: 180, sortable: true, icon: 'vx:profile', render: (r) => (r.resolvedBy ? <AssigneeCell value={r.resolvedBy} /> : <span className="text-grey-500">—</span>), text: (r) => r.resolvedBy },
    { key: 'resolvedAt', label: 'Resolved At', width: 150, sortable: true, icon: 'vx:calendar-tick', render: (r) => <span className="cell">{r.resolvedAt}</span>, text: (r) => r.resolvedAt, sortValue: (r) => r.resolvedAtIso },
  ];
  return [...wired.filter((c) => c.key !== 'fst').slice(0, at - 1), ...extra, ...wired.slice(at)];
}

/** A follow-up's cell as the prototype's CSV export writes it (`cellText`). */
function exportText(key: string, r: FollowFull): string {
  switch (key) {
    case 'fdate': return r.fdate ? isoOf(String(r.fdate)) : '';
    case 'created': return r.created ? isoOf(String(r.created)) : '';
    case 'ln': return r.ln ? `${r.ln} note${r.ln > 1 ? 's' : ''}` : '';
    case 'mn': return Number((r as unknown as { mn?: number }).mn ?? 0) ? 'Asked about the visa interview dates.' : '';
    case 'lbl': return r.labels.join(', ');
    default: return String((r as unknown as Record<string, unknown>)[key] ?? '');
  }
}

const Page = ({ first = 'Unresolved' }: { first?: Tab }) => {
  const [tab, setTabRaw] = useState<Tab>(first);
  const [query, setQueryRaw] = useState('');
  const [page, setPage] = useState(1);
  const all = useResource('followups');
  const rows = useMemo(() => (all.data ?? []) as unknown as FollowFull[], [all.data]);
  const n = useMemo(() => ({ Unresolved: rows.filter((r) => !r.resolved).length, Resolved: rows.filter((r) => r.resolved).length }), [rows]);
  const setTab = (t: Tab) => { setTabRaw(t); setPick(null); setPeek(null); setPage(1); } /* the prototype's `fuTab` goes back to page 1 */;
  const setQuery = (q: string) => { setQueryRaw(q); setPage(1); };
  const [open, setOpen] = useState(false) /* the prototype keeps the cards hidden until the dashboard toggle is pressed */;
  const [pick, setPick] = useState<CardKey | null>(null);
  const T0 = useMemo(todayIso, []);
  const cards = useMemo(() => cardsFor(tab, T0), [tab, T0]);
  const counts = useMemo(() => cards.map((c) => rows.filter((r) => r.resolved === (tab === 'Resolved') && c.test(r)).length), [cards, rows, tab]);
  const only = cards.find((c) => c.key === pick)?.test;
  const [sort, setSort] = useState<TableSort>({ key: null, dir: 1 });
  const select = useCallback(followsIn(tab, query, only, !!sort.key), [tab, query, only, !!sort.key]);
  const ops = useRowOps<FollowFull>('followups');
  const [gone, setGone] = useState<{ name: string; undo: () => void } | null>(null);
  /* prototype `fuResolve`: resolved by the signed-in admin today, the row leaves the tab; Undo puts it back. Delete (`rowDel`): at once, big toast with Undo. */
  const act = useCallback((r: FollowFull) => (
    <span onClick={(e) => e.stopPropagation()}>
      <ActionsCell variant="follow" resolved={r.resolved}
        onResolve={() => {
          const now = new Date(); const iso = todayIso();
          const undo = ops.write(String(r.id), (x) => (x.resolved
            ? { ...x, resolved: false, resolvedBy: '', resolvedAt: '', resolvedAtIso: '' }
            : { ...x, resolved: true, resolvedBy: 'Mohamed Saeed', resolvedAt: `${now.getDate()} ${MONTHS[now.getMonth()]} ${now.getFullYear()}`, resolvedAtIso: iso }));
          undoToast(r.resolved ? `Follow-up for ${r.name} reopened` : `Follow-up for ${r.name} resolved`, undo);
        }}
        onView={() => { location.hash = `#lead/${encodeURIComponent(String(r.id))}`; } /* prototype: View opens the lead's full profile */}
        onDelete={() => { const undo = ops.remove(String(r.id)); setGone({ name: r.name, undo }); }} />
    </span>
  ), [ops]); // eslint-disable-line react-hooks/exhaustive-deps
  const columns0 = useMemo(() => columnsFor(tab, act), [tab, act]);
  const cs = useColumnSettings<FollowFull>(`followups:${tab}`, columns0);
  const columns = cs.columns;
  const [peek, setPeek] = useState<string | null>(null) /* the lead side panel (prototype `pvOpen`) */;
  const [viewIds, setViewIds] = useState<string[] | null>(null) /* the rows as the table lists them (filters, sort): Previous / Next follow it */;
  const peekIds = useMemo(() => viewIds ?? select(rows).map((r) => String(r.id)), [viewIds, select, rows]);
  const ctl = useRecordControls<FollowFull>(rows, columns, FOLLOWUPS_CONTROLS);
  const fx = ctl.tableProps.filters;
  const selectX = useCallback((rs: FollowFull[]) => matchExtras(select(rs), FOLLOWUPS_CONTROLS, fx), [select, fx]) /* Filter panel fields with no column */;
  const shown = rows.length ? n : { Unresolved: 700, Resolved: 100 };
  const bulk = useRecordBulk<FollowFull>({ name: 'follow', resource: 'followups', columns: columns.filter((c) => !c.hidden && c.key !== 'act').map((c) => ({ key: c.key, label: String(c.label) })), text: exportText, view: peekIds });
  return (
    <ListPage
      route="leads/follow-ups"
      dashboardToggle
      statsOpen={open}
      onToggleStats={() => setOpen(!open)}
      stats={(
        <div className="grid grid-cols-4 gap-6 mt-4">
          {cards.map((c, i) => (
            <button key={c.key} type="button" aria-pressed={pick === c.key} data-tip={pick === c.key ? 'Show all follow-ups' : `Show only ${c.label.toLowerCase()}`}
              onClick={() => { setPick(pick === c.key ? null : c.key); setPage(1); }}
              className={clsx('card !rounded-2xl p-4 flex items-start justify-between text-left transition', pick === c.key ? '!border-primary-1000 ring-2 ring-primary-200' : 'hover:border-primary-300')}>
              <div><div className="text-sm text-grey-700">{c.label}</div><div className="text-[28px] font-semibold leading-tight mt-2 tnum" style={{ color: c.color }}>{counts[i]}</div></div>
              <span className="w-10 h-10 rounded-xl bg-primary-100 text-primary-1000 flex items-center justify-center"><Icon name={c.icon} size={22} color="#5B31AA" /></span>
            </button>
          ))}
        </div>
      )}
      tabs={<Tabs value="leads/follow-ups" onChange={(v) => { window.location.hash = `#${v}`; }} tabs={[{ label: 'Leads', value: 'leads', count: leadsTabCount() }, { label: 'Follow-ups', value: 'leads/follow-ups', count: shown.Unresolved + shown.Resolved }]}><PillTabs variant="chip" value={tab} onChange={(v) => setTab(v as Tab)} tabs={[{ label: 'Unresolved', count: shown.Unresolved }, { label: 'Resolved', count: shown.Resolved }]} /></Tabs>}
    >
      <Card className="mt-4 overflow-hidden">
        <TableToolbar variant="leads" showAdd={false} onSettings={cs.onSettings} query={query} onQueryChange={setQuery} onClearSearch={() => setQuery('')} {...ctl.toolbar} />
        <ResourceDataTable<FollowFull> key={tab} resource="followups" onBulkAction={bulk.onBulkAction} select={selectX} query={query} onClearSearch={() => setQuery('')} page={page} onPageChange={setPage} onRowClick={(r) => setPeek(String(r.id))} onViewRows={(rs) => setViewIds(rs.map((r) => String(r.id)))} openRowId={peek ?? undefined} sort={sort} onSortChange={setSort} variant="page" columns={columns} {...ctl.tableProps} />
        {bulk.overlay}
        {ctl.overlays}
        {cs.drawer}
        {gone ? <DeletedToast name={gone.name} onUndo={() => { gone.undo(); setGone(null); }} onClose={() => setGone(null)} /> : null}
        {peek ? <LeadPeek id={peek} ids={peekIds} onChange={setPeek} onClose={() => setPeek(null)} /> : null}
      </Card>
    </ListPage>
  );
};

/** `#leads/follow-ups` — `pgFollow`, Unresolved tab: the prototype's 700 unresolved follow-ups, oldest follow-up date first, paged 25 at a time. */
export const Default = () => <Page />;
/** Resolved tab: the 100 resolved follow-ups with Resolved By and Resolved At, no Follow-up Status. */
export const Resolved = () => <Page first="Resolved" />;
