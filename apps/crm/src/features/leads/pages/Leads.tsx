// Page `Leads` — one component per state; ../routes.ts says which one each route renders.
import { useCallback, useMemo, useState } from 'react';
import { ListPage } from '@/components/templates/ListPage';
import { Tabs } from '@/components/molecules/Tabs';
import { Card } from '@/components/molecules/Card';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { LEAD_COLUMNS, type LeadRow } from '@/components/organisms/DataTable/samples';
import { ResourceDataTable } from '@crm/shared/table/ResourceDataTable';
import { useLeadsTable } from '@crm/shared/tia/leadsTable';
import { useResource } from '@crm/data';
import { LeadPeek } from '@crm/shared/profile/LeadPeek';
import { useRecordControls } from '@crm/shared/table/useRecordControls';
import { LEADS_CONTROLS } from '@crm/shared/table/controls';


/** The prototype's `applyRows('leads', …)`: `Active only` (archived leads are not in the table) and the search box, which looks in name, code, email, status and rank. */
const SEARCH_IN = ['name', 'code', 'email', 'status', 'rank'] as const;
const leadsMatching = (query: string) => (rows: LeadRow[]) => {
  const q = query.trim().toLowerCase();
  return rows.filter((r) => !r.archived && (!q || SEARCH_IN.some((f) => String(r[f]).toLowerCase().includes(q))));
};

/** Labels is a list per lead: the column filter matches each label, not the joined text. */
const COLUMNS = LEAD_COLUMNS.map((c) => (c.key === 'lbl' ? { ...c, filter: { kind: 'choice' as const, values: (r: LeadRow) => r.labels } } : c));

const LeadsTabs = ({ route = 'leads' }: { route?: string }) => <Tabs value={route} tabs={[{ label: 'Leads', value: 'leads', count: '1385' }, { label: 'Follow-ups', value: 'leads/follow-ups', count: 800 }]} />;

const Page = ({ collapsed = false, stats = false }: { collapsed?: boolean; stats?: boolean }) => {
  const [open, setOpen] = useState(stats);
  /* selection and column filters are shared with Ask Tia ("Ask Tia about these", "Open in Leads with this filter") */
  const t = useLeadsTable();
  const [query, setQueryRaw] = useState('');
  const [page, setPage] = useState(1);
  const setQuery = (q: string) => { setQueryRaw(q); setPage(1); } /* a new search starts on page 1, as the prototype does */;
  const select = useCallback(leadsMatching(query), [query]);
  const all = useResource('leads');
  const active = useMemo(() => ((all.data ?? []) as unknown as LeadRow[]).filter((r) => !r.archived), [all.data]);
  const [peek, setPeek] = useState<string | null>(null) /* the lead side panel (prototype `pvOpen`) */;
  const [viewIds, setViewIds] = useState<string[] | null>(null) /* the rows as the table lists them (filters, sort): Previous / Next follow it */;
  const peekIds = useMemo(() => viewIds ?? select(active).map((r) => String(r.id)), [viewIds, select, active]);
  const ctl = useRecordControls<LeadRow>(active, COLUMNS, LEADS_CONTROLS, { filters: t.filters, onFiltersChange: t.onFiltersChange });
  return (
    <ListPage route="leads" menuCollapsed={collapsed} dashboardToggle statsOpen={open} onToggleStats={() => setOpen(!open)} tabs={<LeadsTabs />}>
      <Card className="mt-6 overflow-hidden">
        <TableToolbar variant="leads" addLabel="Add Leads" {...ctl.toolbar} query={query} onQueryChange={setQuery} onClearSearch={() => setQuery('')} />
        <ResourceDataTable<LeadRow> resource="leads" select={select} query={query} onClearSearch={() => setQuery('')} page={page} onPageChange={setPage} onRowClick={(r) => setPeek(String(r.id))} onViewRows={(rows) => setViewIds(rows.map((r) => String(r.id)))} openRowId={peek ?? undefined} variant="page" columns={COLUMNS} selection={t.selection} onSelectionChange={t.onSelectionChange} {...ctl.tableProps} />
        {ctl.overlays}
        {peek ? <LeadPeek id={peek} ids={peekIds} onChange={setPeek} onClose={() => setPeek(null)} /> : null}
      </Card>
    </ListPage>
  );
};

/** `#leads` — `pgLeads`: Leads / Follow-ups tabs, toolbar, the prototype's 1,385 active leads, paged 25 at a time (the dashboard cards are hidden until the status-bar toggle is pressed). */
export const Default = () => <Page />;
/** Side menu collapsed to 80 px. */
export const SidebarCollapsed = () => <Page collapsed />;
