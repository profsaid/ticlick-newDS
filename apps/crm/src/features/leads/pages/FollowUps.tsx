// Page `FollowUps` — one component per state; ../routes.ts says which one each route renders.
import { useCallback, useMemo, useState } from 'react';
import { ListPage } from '@/components/templates/ListPage';
import { Tabs } from '@/components/molecules/Tabs';
import { PillTabs } from '@/components/molecules/PillTabs';
import { Card } from '@/components/molecules/Card';
import { AssigneeCell } from '@/components/organisms/DataTable/cells';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { FOLLOWUP_COLUMNS, type FollowRow } from '@/components/organisms/DataTable/samples';
import type { DataTableColumn } from '@/components/organisms/DataTable';
import { ResourceDataTable } from '@crm/shared/table/ResourceDataTable';
import { useResource } from '@crm/data';
import { useRecordControls } from '@crm/shared/table/useRecordControls';
import { FOLLOWUPS_CONTROLS } from '@crm/shared/table/controls';
import { isoOfText } from '@crm/shared/table/cells';

/** A follow-up of the prototype's table: the columns' fields plus what the tabs and the sort need. */
type FollowFull = FollowRow & { ref: string; resolved: boolean; resolvedBy: string; resolvedAt: string; resolvedAtIso: string; fdateIso: string };
type Tab = 'Unresolved' | 'Resolved';

/** The prototype's `tRows('follow', …)`: the tab, then the search box (name, code and email). The default order is the follow-up date, oldest first (Resolved: resolved last first), unless a column sorts. */
const followsIn = (tab: Tab, query: string) => (rows: FollowFull[]) => {
  const q = query.trim().toLowerCase();
  const res = tab === 'Resolved';
  return rows
    .filter((r) => r.resolved === res && (!q || [r.name, r.ref, r.email].some((v) => v.toLowerCase().includes(q))))
    .sort(res ? (a, b) => (a.resolvedAtIso < b.resolvedAtIso ? 1 : a.resolvedAtIso > b.resolvedAtIso ? -1 : 0) : (a, b) => (a.fdateIso < b.fdateIso ? -1 : a.fdateIso > b.fdateIso ? 1 : 0));
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** `7 Dec 2026` → `2026-12-07`, so dates sort by day and not by letters. */
const isoOf = (d: string) => { const [day, mon, year] = d.split(' '); return `${year}-${String(MONTHS.indexOf(mon) + 1).padStart(2, '0')}-${day.padStart(2, '0')}`; };

/** Columns of the tab: Resolved has no Follow-up Status and ends with Resolved By and Resolved At (prototype `pgFollow`). */
function columnsFor(tab: Tab): DataTableColumn<FollowFull>[] {
  const base = (FOLLOWUP_COLUMNS as unknown as DataTableColumn<FollowFull>[]).map((c) =>
    c.key === 'fdate' || c.key === 'created' || c.key === 'upd' ? { ...c, sortValue: (r: FollowFull) => isoOf(String(r[c.key as 'fdate' | 'created' | 'upd'])), filter: { kind: 'date' as const, date: (r: FollowFull) => isoOfText(String(r[c.key as 'fdate' | 'created' | 'upd'])) } }
    : c.key === 'lbl' ? { ...c, filter: { kind: 'choice' as const, values: (r: FollowFull) => r.labels } }
    : c.key === 'ln' ? { ...c, filter: { kind: 'notes' as const, dates: (r: FollowFull) => (r.lnLatest ? [r.lnLatest.at] : []), count: (r: FollowFull) => r.ln } } : c);
  if (tab === 'Unresolved') return base;
  const at = base.findIndex((c) => c.key === 'act');
  const extra: DataTableColumn<FollowFull>[] = [
    { key: 'resolvedBy', label: 'Resolved By', width: 180, sortable: true, icon: 'vx:profile', render: (r) => (r.resolvedBy ? <AssigneeCell value={r.resolvedBy} /> : <span className="text-grey-500">—</span>), text: (r) => r.resolvedBy },
    { key: 'resolvedAt', label: 'Resolved At', width: 150, sortable: true, icon: 'vx:calendar-tick', render: (r) => <span className="cell">{r.resolvedAt}</span>, text: (r) => r.resolvedAt, sortValue: (r) => r.resolvedAtIso },
  ];
  return [...base.filter((c) => c.key !== 'fst').slice(0, at - 1), ...extra, ...base.slice(at)];
}

const Page = ({ first = 'Unresolved' }: { first?: Tab }) => {
  const [tab, setTabRaw] = useState<Tab>(first);
  const [query, setQueryRaw] = useState('');
  const [page, setPage] = useState(1);
  const all = useResource('followups');
  const rows = useMemo(() => (all.data ?? []) as unknown as FollowFull[], [all.data]);
  const n = useMemo(() => ({ Unresolved: rows.filter((r) => !r.resolved).length, Resolved: rows.filter((r) => r.resolved).length }), [rows]);
  const setTab = (t: Tab) => { setTabRaw(t); setPage(1); } /* the prototype's `fuTab` goes back to page 1 */;
  const setQuery = (q: string) => { setQueryRaw(q); setPage(1); };
  const select = useCallback(followsIn(tab, query), [tab, query]);
  const columns = useMemo(() => columnsFor(tab), [tab]);
  const ctl = useRecordControls<FollowFull>(rows, columns, FOLLOWUPS_CONTROLS);
  const shown = rows.length ? n : { Unresolved: 700, Resolved: 100 };
  return (
    <ListPage
      route="leads/follow-ups"
      dashboardToggle
      statsOpen={false}
      tabs={<Tabs value="leads/follow-ups" tabs={[{ label: 'Leads', value: 'leads', count: '1385' }, { label: 'Follow-ups', value: 'leads/follow-ups', count: shown.Unresolved + shown.Resolved }]}><PillTabs variant="chip" value={tab} onChange={(v) => setTab(v as Tab)} tabs={[{ label: 'Unresolved', count: shown.Unresolved }, { label: 'Resolved', count: shown.Resolved }]} /></Tabs>}
    >
      <Card className="mt-4 overflow-hidden">
        <TableToolbar variant="leads" showAdd={false} query={query} onQueryChange={setQuery} onClearSearch={() => setQuery('')} {...ctl.toolbar} />
        <ResourceDataTable<FollowFull> key={tab} resource="followups" select={select} query={query} onClearSearch={() => setQuery('')} page={page} onPageChange={setPage} variant="page" columns={columns} {...ctl.tableProps} />
        {ctl.overlays}
      </Card>
    </ListPage>
  );
};

/** `#leads/follow-ups` — `pgFollow`, Unresolved tab: the prototype's 700 unresolved follow-ups, oldest follow-up date first, paged 25 at a time. */
export const Default = () => <Page />;
/** Resolved tab: the 100 resolved follow-ups with Resolved By and Resolved At, no Follow-up Status. */
export const Resolved = () => <Page first="Resolved" />;
