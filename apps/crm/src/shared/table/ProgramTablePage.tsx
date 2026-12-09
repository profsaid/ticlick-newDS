import { useMemo, useState } from 'react';
import { ListPage } from '@/components/templates/ListPage';
import { ProgramSwitcher } from '@/components/molecules/ProgramSwitcher';
import { StatCardGroup } from '@/components/molecules/StatCard';
import { Toast } from '@/components/molecules/Toast';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { DataTable } from '@/components/organisms/DataTable';
import { Tabs } from '@/components/molecules/Tabs';
import { PaxCard, FixturePageTable } from './PaxCard';
import { LOADING_COLUMNS } from './useTableFixture';
import { SubRowsContext, SaSubTable, type SubRowsFile } from './SaSubRows';
import { LoadError } from '@crm/shared/states/LoadError';
import { useProgram } from '@crm/shared/program/useProgram';
import { useResource, type ResourceKey } from '@crm/data';
import type { TableFixture } from './cells';
import { ParticipantPeek } from '@crm/shared/profile/ParticipantPeek';
import { AppPeek } from '@crm/shared/profile/AppPeek';
import { SaPeek } from '@crm/shared/profile/SaPeek';
import { useTableControls, type ControlsSpec } from './useTableControls';

type Cell = Record<string, unknown>;
const txt = (c: Cell | undefined) => String(c?.name ?? c?.t ?? c?.v ?? '').toLowerCase();
const SA_TABS = ['All', 'Pending review', 'Preparing', 'Submitted', 'Offer received', 'Offer accepted', 'Confirmed', 'Enrolled', 'Closed'];
/** The bulk bar variant of each table page (`bulkbar` in the prototype). */
const BULK_TABLE: Record<string, 'ceApps' | 'cePlace' | 'ceDocs' | 'saDocs' | 'saApps' | undefined> = { applications: 'ceApps', placements: 'cePlace', documents: 'ceDocs', 'sa/documents': 'saDocs', 'sa/applications': 'saApps' };
export const programSlug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** The prototype's search on the participant tables (`paxRows`): name, code, email and phone. */
export const matchingParticipants = (fx: TableFixture, query: string, withPhone = true): TableFixture => {
  const q = query.trim().toLowerCase();
  if (!q) return fx;
  return { ...fx, rows: fx.rows.filter((r) => [txt(r.cells[0]), String((r.cells[0] as Cell).sub ?? '').toLowerCase(), txt(r.cells[1]), ...(withPhone ? [txt(r.cells[2])] : [])].some((v) => v.includes(q))) } as TableFixture;
};

/** Gives each `satog` cell its row id, so the chevron knows which student it opens. */
const withRowIds = (fx: TableFixture, on: boolean): TableFixture => (on ? { ...fx, rows: fx.rows.map((r) => ({ ...r, cells: r.cells.map((c) => (c.k === 'satog' ? { ...c, rid: r.id } : c)) })) } as TableFixture : fx);

/** Counts of an application-status column (`k:'app'` cells carry "…, status <name> — change") for the Applications stat cards. */
export const countStatuses = (fx: TableFixture, label: string): Record<string, number> => {
  const i = fx.cols.findIndex((c) => (c as { label?: string }).label === label);
  const out: Record<string, number> = {};
  if (i < 0) return out;
  for (const r of fx.rows) { const m = /status (.+?) —/.exec(String((r.cells[i] as Cell | undefined)?.a ?? '')); if (m) out[m[1]] = (out[m[1]] ?? 0) + 1; }
  return out;
};

/**
 * A Cultural Exchange page that is one participant table per program (`paxPage`: Placements, Documents): the program switcher in the status bar, search,
 * and the program's every row read from `<resource>__<program>`. Changing the program loads that program's file and starts on page 1 with an empty search.
 */
export function ProgramTablePage({ route, resource, countKey, controls, list, statusLabel, statCards, searchPhone = true, scope = 'ce', docStats, legend, showAdd, saStatus }: {
  route: string; resource: string; countKey: string;
  /** What the Filter panel and the Group by menu offer. */
  controls: ControlsSpec;
  /** The Applications pages: list toolbar with Add, dashboard toggle in the status bar (the participants toolbar otherwise). */
  list?: boolean;
  /** Applications only: the status column and the four stat cards [label, status value] shown when the dashboard toggle is on. */
  statusLabel?: string; statCards?: [string, string][];
  /** Placements / Documents search phone too (`paxRows`); Applications / All Participants do not (`tRows`). */
  searchPhone?: boolean;
  /** Which module's programs: Cultural Exchange (default) or Study Abroad (adds "All programs"). */
  scope?: 'ce' | 'sa';
  /** Study Abroad Documents: four always-open stat cards counting the documents the program requires (Pending, Approved, Rejected, Not uploaded). */
  docStats?: boolean;
  /** Study Abroad Documents: the "Required by the program" key under the toolbar. */
  legend?: boolean;
  /** Study Abroad Applications: the status tabs (ids per tab come with the file as `tabs`) and the four stat cards (`stats`), as `pgSaApps`. */
  saStatus?: boolean;
  /** Overrides the toolbar's Add button (default: only on the list pages). */
  showAdd?: boolean;
}) {
  const { programs, program, counts, defaultProgram, setProgram, setDefault } = useProgram(scope, countKey);
  const [toast, setToast] = useState<string | null>(null);
  const [query, setQueryRaw] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [viewIds, setViewIds] = useState<string[] | null>(null) /* the rows as the table lists them (filters, sort): Previous / Next follow it */;
  const peek = scope === 'ce' && (route === 'placements' || route === 'documents') /* the rows are the participants of `ce-profiles__<program>` */;
  const saPeek = scope === 'sa' && (route === 'sa/applications' || route === 'sa/documents') /* the rows are the students of `sa-profiles__apps` */;
  const appPeek = scope === 'ce' && (route === 'applications' || route === 'all-participants') /* the rows are the application records of `ce-app-profiles__<program>` */;
  const [page, setPage] = useState(1);
  const [tab, setTab] = useState('All');
  const [statsOpen, setStatsOpen] = useState(false);
  const [statsTouched, setStatsTouched] = useState(false) /* Documents opens with its stat cards showing (`S.collapsed` is unset); the toggle then closes them */;
  const setQuery = (q: string) => { setQueryRaw(q); setPage(1); } /* a new search starts on page 1, as the prototype does */;
  const file = useResource(`${resource}__${programSlug(program)}` as ResourceKey);
  const data = file.data as unknown as TableFixture | undefined;
  const [openSubs, setOpenSubs] = useState<Set<string>>(() => new Set());
  const toggleSub = (id: string) => setOpenSubs((o) => { const n = new Set(o); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const subFile = useResource(`sa-subrows__${programSlug(program)}` as ResourceKey, { enabled: !!saStatus }).data as unknown as SubRowsFile | undefined;
  const tabIds = (data as unknown as { tabs?: Record<string, string[]> } | undefined)?.tabs;
  const byTab = useMemo(() => {
    if (!data || !saStatus || !tabIds || tab === 'All' || !tabIds[tab]) return data;
    const by = new Map(data.rows.map((r) => [r.id, r]));
    return { ...data, rows: tabIds[tab].map((id) => by.get(id)).filter(Boolean) } as unknown as TableFixture;
  }, [data, saStatus, tabIds, tab]);
  const fixture = useMemo(() => (byTab ? withRowIds(matchingParticipants(byTab, query, searchPhone), !!saStatus) : undefined), [byTab, query, searchPhone]);
  const ctl = useTableControls(data, controls);
  const stats = useMemo(() => {
    if (data && saStatus) {
      const st = (data as unknown as { stats?: number[] }).stats ?? [];
      return <StatCardGroup items={[['Pending review', 'STUDENTS'], ['School applications', 'OPEN'], ['Offers waiting', 'APPLICATIONS'], ['Enrolled', 'STUDENTS']].map(([label, unit], i) => ({ label, value: String(st[i] ?? 0), unit }))} />;
    }
    if (data && docStats) {
      const n: Record<string, number> = {};
      data.cols.forEach((c, i) => { if (!String((c as { dot?: string }).dot).includes('secondary')) return; for (const r of data.rows) { const m = /: (.+?)\. Show/.exec(String((r.cells[i] as Cell | undefined)?.a ?? '')); if (m) n[m[1]] = (n[m[1]] ?? 0) + 1; } });
      return <StatCardGroup items={['Pending', 'Approved', 'Rejected', 'Not uploaded'].map((label) => ({ label, value: String(n[label] ?? 0), unit: 'DOCUMENTS' }))} />;
    }
    if (!data || !statCards || !statusLabel) return undefined;
    const n = countStatuses(data, statusLabel);
    return <StatCardGroup items={statCards.map(([label, v]) => ({ label, value: String(n[v] ?? 0), unit: 'APPLICATIONS' }))} />;
  }, [data, statCards, statusLabel, docStats, saStatus]);
  return (
    <ListPage route={route} stats={stats} statsOpen={docStats ? statsOpen || !statsTouched : statsOpen} onToggleStats={() => { if (docStats && !statsTouched) { setStatsTouched(true); setStatsOpen(false); } else setStatsOpen((o) => !o); }} dashboardToggle={list} chips={<ProgramSwitcher programs={programs} value={program} counts={counts} defaultProgram={defaultProgram} onDefaultChange={setDefault} onApplied={setToast}
      onChange={(p) => { setOpen(null); setProgram(p); setPage(1); setQueryRaw(''); ctl.reset(); }} />}>
      <PaxCard>
        <TableToolbar variant={list ? 'list' : 'participants'} addLabel={list ? 'Add' : ''} showAdd={showAdd ?? !!list} query={query} onQueryChange={setQuery} onClearSearch={() => setQuery('')} {...ctl.toolbar} />
        {saStatus ? <Tabs tabs={SA_TABS.map((t) => ({ label: t, count: t === 'All' ? data?.rows.length : tabIds?.[t]?.length }))} value={tab} onChange={(t) => { setTab(t); setPage(1); }} /> : null}
        {legend ? <div className="flex items-center gap-4 text-xs text-grey-600 px-6 pt-1 pb-3"><span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-secondary-1000"></span>Required by the program</span></div> : null}
        {saStatus && tab !== 'All' ? <div className="px-6 pb-2 -mt-1 text-sm text-grey-600">{tab === 'Pending review' ? 'Students waiting for the agency to review their application · oldest first' : <>Showing students with a school application in <b className="font-medium text-grey-900">{tab}</b> · only those applications are listed</>}</div> : null}
        {file.isError ? <LoadError what="this table" table onRetry={() => void file.refetch()} />
          : fixture ? <SubRowsContext.Provider value={{ open: openSubs, toggle: toggleSub }}><FixturePageTable key={program} bulkTable={BULK_TABLE[route]} onRowClick={peek || appPeek || saPeek ? (r: { id: string }) => setOpen(r.id) : undefined} onViewRows={peek || appPeek || saPeek ? (rs: { id: string }[]) => setViewIds(rs.map((r) => String(r.id))) : undefined} fixture={fixture} renderSubRows={saStatus && subFile ? (row: { id: string }, span: number) => (openSubs.has(row.id) ? <SaSubTable studentId={row.id} file={subFile} span={span} /> : null) : undefined} query={query} onClearSearch={() => setQuery('')} page={page} onPageChange={setPage} {...ctl.tableProps} /></SubRowsContext.Provider>
          : <DataTable variant="page" loading columns={LOADING_COLUMNS} rows={[]} />}
      </PaxCard>
      {ctl.overlays}
      {saPeek && open ? <SaPeek source="apps" id={open} ids={viewIds ?? fixture?.rows.map((r) => String(r.id)) ?? []} onChange={setOpen} onClose={() => setOpen(null)} /> : null}
      {appPeek && open ? <AppPeek program={program} id={open} ids={viewIds ?? fixture?.rows.map((r) => String(r.id)) ?? []} onChange={setOpen} onClose={() => setOpen(null)} /> : null}
      {peek && open ? <ParticipantPeek program={program} id={open} ids={viewIds ?? fixture?.rows.map((r) => String(r.id)) ?? []} onChange={setOpen} onClose={() => setOpen(null)} /> : null}
      {toast ? <Toast message={toast} open autoClose onClose={() => setToast(null)} /> : null}
    </ListPage>
  );
}
