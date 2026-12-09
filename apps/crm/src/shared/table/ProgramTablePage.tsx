import { useMemo, useState } from 'react';
import { ListPage } from '@/components/templates/ListPage';
import { ProgramSwitcher } from '@/components/molecules/ProgramSwitcher';
import { StatCardGroup } from '@/components/molecules/StatCard';
import { Toast } from '@/components/molecules/Toast';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { DataTable } from '@/components/organisms/DataTable';
import { PaxCard, FixturePageTable } from './PaxCard';
import { LOADING_COLUMNS } from './useTableFixture';
import { LoadError } from '@crm/shared/states/LoadError';
import { useProgram } from '@crm/shared/program/useProgram';
import { useResource, type ResourceKey } from '@crm/data';
import type { TableFixture } from './cells';
import { useTableControls, type ControlsSpec } from './useTableControls';

type Cell = Record<string, unknown>;
const txt = (c: Cell | undefined) => String(c?.name ?? c?.t ?? c?.v ?? '').toLowerCase();
export const programSlug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** The prototype's search on the participant tables (`paxRows`): name, code, email and phone. */
export const matchingParticipants = (fx: TableFixture, query: string, withPhone = true): TableFixture => {
  const q = query.trim().toLowerCase();
  if (!q) return fx;
  return { ...fx, rows: fx.rows.filter((r) => [txt(r.cells[0]), String((r.cells[0] as Cell).sub ?? '').toLowerCase(), txt(r.cells[1]), ...(withPhone ? [txt(r.cells[2])] : [])].some((v) => v.includes(q))) } as TableFixture;
};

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
export function ProgramTablePage({ route, resource, countKey, controls, list, statusLabel, statCards, searchPhone = true, scope = 'ce', docStats, legend, showAdd }: {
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
  /** Overrides the toolbar's Add button (default: only on the list pages). */
  showAdd?: boolean;
}) {
  const { programs, program, counts, defaultProgram, setProgram, setDefault } = useProgram(scope, countKey);
  const [toast, setToast] = useState<string | null>(null);
  const [query, setQueryRaw] = useState('');
  const [page, setPage] = useState(1);
  const [statsOpen, setStatsOpen] = useState(false);
  const [statsTouched, setStatsTouched] = useState(false) /* Documents opens with its stat cards showing (`S.collapsed` is unset); the toggle then closes them */;
  const setQuery = (q: string) => { setQueryRaw(q); setPage(1); } /* a new search starts on page 1, as the prototype does */;
  const file = useResource(`${resource}__${programSlug(program)}` as ResourceKey);
  const data = file.data as unknown as TableFixture | undefined;
  const fixture = useMemo(() => (data ? matchingParticipants(data, query, searchPhone) : undefined), [data, query, searchPhone]);
  const ctl = useTableControls(data, controls);
  const stats = useMemo(() => {
    if (data && docStats) {
      const n: Record<string, number> = {};
      data.cols.forEach((c, i) => { if (!String((c as { dot?: string }).dot).includes('secondary')) return; for (const r of data.rows) { const m = /: (.+?)\. Show/.exec(String((r.cells[i] as Cell | undefined)?.a ?? '')); if (m) n[m[1]] = (n[m[1]] ?? 0) + 1; } });
      return <StatCardGroup items={['Pending', 'Approved', 'Rejected', 'Not uploaded'].map((label) => ({ label, value: String(n[label] ?? 0), unit: 'DOCUMENTS' }))} />;
    }
    if (!data || !statCards || !statusLabel) return undefined;
    const n = countStatuses(data, statusLabel);
    return <StatCardGroup items={statCards.map(([label, v]) => ({ label, value: String(n[v] ?? 0), unit: 'APPLICATIONS' }))} />;
  }, [data, statCards, statusLabel, docStats]);
  return (
    <ListPage route={route} stats={stats} statsOpen={docStats ? statsOpen || !statsTouched : statsOpen} onToggleStats={() => { if (docStats && !statsTouched) { setStatsTouched(true); setStatsOpen(false); } else setStatsOpen((o) => !o); }} dashboardToggle={list} chips={<ProgramSwitcher programs={programs} value={program} counts={counts} defaultProgram={defaultProgram} onDefaultChange={setDefault} onApplied={setToast}
      onChange={(p) => { setProgram(p); setPage(1); setQueryRaw(''); ctl.reset(); }} />}>
      <PaxCard>
        <TableToolbar variant={list ? 'list' : 'participants'} addLabel={list ? 'Add' : ''} showAdd={showAdd ?? !!list} query={query} onQueryChange={setQuery} onClearSearch={() => setQuery('')} {...ctl.toolbar} />
        {legend ? <div className="flex items-center gap-4 text-xs text-grey-600 px-6 pt-1 pb-3"><span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-secondary-1000"></span>Required by the program</span></div> : null}
        {file.isError ? <LoadError what="this table" table onRetry={() => void file.refetch()} />
          : fixture ? <FixturePageTable key={program} fixture={fixture} query={query} onClearSearch={() => setQuery('')} page={page} onPageChange={setPage} {...ctl.tableProps} />
          : <DataTable variant="page" loading columns={LOADING_COLUMNS} rows={[]} />}
      </PaxCard>
      {ctl.overlays}
      {toast ? <Toast message={toast} open autoClose onClose={() => setToast(null)} /> : null}
    </ListPage>
  );
}
