// Page `SaSchoolApplications` — one component per state; ../routes.ts says which one each route renders.
import { useMemo, useState } from 'react';
import { ListPage } from '@/components/templates/ListPage';
import { ProgramSwitcher } from '@/components/molecules/ProgramSwitcher';
import { StatCardGroup } from '@/components/molecules/StatCard';
import { Tabs } from '@/components/molecules/Tabs';
import { Toast } from '@/components/molecules/Toast';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { DataTable } from '@/components/organisms/DataTable';
import { PaxCard, FixturePageTable } from '@crm/shared/table/PaxCard';
import { LOADING_COLUMNS } from '@crm/shared/table/useTableFixture';
import { LoadError } from '@crm/shared/states/LoadError';
import type { TableFixture } from '@crm/shared/table/cells';
import { useResource, type ResourceKey } from '@crm/data';
import { useProgram } from '@crm/shared/program/useProgram';
import { SchPeek } from '@crm/shared/profile/SchPeek';
import { programSlug } from '@crm/shared/table/ProgramTablePage';
import { useTableControls } from '@crm/shared/table/useTableControls';
import { SA_CONTROLS } from '@crm/shared/table/controls';

const TABS = ['All', 'Shortlisted', 'Preparing', 'Submitted', 'Offer received', 'Offer accepted', 'Confirmed', 'Enrolled', 'Closed'];

/** One program's school applications, extracted from the prototype (`packages/mocks/scripts/extract-sa-sch.py`): the 9 status tabs, each with its own columns and every row (nearest deadline first). */
interface SchFile { program: string; counts: Record<string, number>; views: Record<string, TableFixture> }
type Cell = Record<string, unknown>;
const words = (c: Cell | undefined) => [c?.name, c?.sub, c?.t, c?.a, c?.b, c?.v, c?.school, c?.city, c?.abbr].map((v) => String(v ?? '')).join(' ').toLowerCase();

/** The prototype's search (`tRows` over student, school, major, intake, status, detail): every text of the row except the assignee and actions. */
const matching = (fx: TableFixture, query: string): TableFixture => {
  const q = query.trim().toLowerCase();
  if (!q) return fx;
  return { ...fx, rows: fx.rows.filter((r) => r.cells.some((c) => words(c as Cell).includes(q))) } as TableFixture;
};

/** `#sa/school-applications` — `pgSaSch`: every school application of the 8 programs (300 each, 2,400 in All programs); program switcher, 9 status tabs with counts (each tab has its own columns), search, paging, 4 stat cards with the status-bar toggle. */
export const Default = () => {
  const { programs, program, counts, defaultProgram, setProgram, setDefault } = useProgram('sa', 'saSch');
  const [toast, setToast] = useState<string | null>(null);
  const [tab, setTab] = useState('All');
  const [statsOpen, setStatsOpen] = useState(false);
  const [query, setQueryRaw] = useState('');
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<string | null>(null) /* the application side panel (prototype `pvOpen`) */;
  const [viewIds, setViewIds] = useState<string[] | null>(null) /* the rows as the table lists them: Previous / Next follow it */;
  const setQuery = (q: string) => { setQueryRaw(q); setPage(1); };
  const file = useResource(`sa-school-applications__${programSlug(program)}` as ResourceKey);
  const data = file.data as unknown as SchFile | undefined;
  const fixture = useMemo(() => (data?.views[tab] ? matching(data.views[tab], query) : undefined), [data, tab, query]);
  const ctl = useTableControls(data?.views[tab], SA_CONTROLS['school-applications']);
  const n = (t: string) => String(data?.counts[t] ?? 0);
  const stats = <StatCardGroup items={[{ label: 'Submitted', value: n('Submitted'), unit: 'APPLICATIONS' }, { label: 'Offers waiting', value: n('Offer received'), unit: 'APPLICATIONS' }, { label: 'Confirmed', value: n('Confirmed'), unit: 'APPLICATIONS' }, { label: 'Enrolled', value: n('Enrolled'), unit: 'STUDENTS' }]} />;
  return (
    <ListPage route="sa/school-applications" stats={stats} statsOpen={statsOpen} onToggleStats={() => setStatsOpen((o) => !o)} chips={<ProgramSwitcher programs={programs} value={program} counts={counts} defaultProgram={defaultProgram} onDefaultChange={setDefault} onApplied={setToast}
      onChange={(p) => { setOpen(null); setProgram(p); setPage(1); setQueryRaw(''); ctl.reset(); }} />}>
      <PaxCard>
        <Tabs tabs={TABS.map((t) => ({ label: t, count: data?.counts[t] }))} value={tab} onChange={(t) => { setOpen(null); ctl.reset(); setTab(t); setPage(1); }} />
        <TableToolbar variant="list" addLabel="Add application" query={query} onQueryChange={setQuery} onClearSearch={() => setQuery('')} {...ctl.toolbar} />
        {file.isError ? <LoadError what="this table" table onRetry={() => void file.refetch()} />
          : fixture ? <FixturePageTable openRowId={open} key={tab} onRowClick={(r: { id: string }) => setOpen(r.id)} onViewRows={(rs: { id: string }[]) => setViewIds(rs.map((r) => String(r.id)))} fixture={fixture} query={query} onClearSearch={() => setQuery('')} page={page} onPageChange={setPage} {...ctl.tableProps} />
          : <DataTable variant="page" loading columns={LOADING_COLUMNS} rows={[]} />}
      </PaxCard>
      {ctl.overlays}
      {open ? <SchPeek id={open} ids={viewIds ?? fixture?.rows.map((r) => String(r.id)) ?? []} onChange={setOpen} onClose={() => setOpen(null)} /> : null}
      {toast ? <Toast message={toast} open autoClose onClose={() => setToast(null)} /> : null}
    </ListPage>
  );
};
