// Page `SaTracker` — one component per state; ../routes.ts says which one each route renders.
import { useMemo, useState } from 'react';
import { ListPage } from '@/components/templates/ListPage';
import { ProgramSwitcher } from '@/components/molecules/ProgramSwitcher';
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
import { SaPeek } from '@crm/shared/profile/SaPeek';
import { programSlug } from '@crm/shared/table/ProgramTablePage';
import { useTableControls } from '@crm/shared/table/useTableControls';
import { SA_CONTROLS } from '@crm/shared/table/controls';

/** The prototype's `SA_STG`: the stage tabs of Study Abroad. */
const STAGES = ['Profile', 'Shortlist', 'Applied', 'Offer', 'Visa', 'Travel'];

/** One program's tracker, extracted from the prototype (`packages/mocks/scripts/extract-sa-tracker.py`): the 6 stages, each with its own columns and every row. */
interface TrackerFile { program: string; tabs: Array<{ t: string; n: string }>; views: Record<string, TableFixture> }
type Cell = Record<string, unknown>;

/** The prototype's search on the tracker (`tRows` over name and code). */
const matching = (fx: TableFixture, query: string): TableFixture => {
  const q = query.trim().toLowerCase();
  if (!q) return fx;
  return { ...fx, rows: fx.rows.filter((r) => { const c = r.cells[0] as Cell; return [c.name, c.t, c.sub].some((v) => String(v ?? '').toLowerCase().includes(q)); }) } as TableFixture;
};

/** `#sa/tracker` — `trackPage` for Study Abroad: program switcher (with All programs), the 6 stage tabs with counts, search by name or code, paging; every student of the chosen program. */
export const Default = () => {
  const { programs, program, counts, defaultProgram, setProgram, setDefault } = useProgram('sa', 'saTrack');
  const [toast, setToast] = useState<string | null>(null);
  const [stage, setStage] = useState('Profile');
  const [query, setQueryRaw] = useState('');
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<string | null>(null) /* the student side panel (prototype `pvOpen`) */;
  const [viewIds, setViewIds] = useState<string[] | null>(null) /* the rows as the table lists them (filters, sort): Previous / Next follow it */;
  const setQuery = (q: string) => { setQueryRaw(q); setPage(1); };
  const file = useResource(`sa-tracker__${programSlug(program)}` as ResourceKey);
  const data = file.data as unknown as TrackerFile | undefined;
  const fixture = useMemo(() => (data?.views[stage] ? matching(data.views[stage], query) : undefined), [data, stage, query]);
  const ctl = useTableControls(data?.views[stage], SA_CONTROLS.tracker);
  return (
    <ListPage route="sa/tracker" chips={<ProgramSwitcher programs={programs} value={program} counts={counts} defaultProgram={defaultProgram} onDefaultChange={setDefault} onApplied={setToast}
      onChange={(p) => { setOpen(null); setProgram(p); setPage(1); setQueryRaw(''); ctl.reset(); }} />}>
      <PaxCard>
        <Tabs tabs={STAGES.map((s) => ({ label: s, count: data?.tabs.find((t) => t.t === s)?.n }))} value={stage} autoIcons={false} onChange={(s) => { setOpen(null); ctl.reset(); setStage(s); setPage(1); }} />
        <TableToolbar variant="list" addLabel="" showAdd={false} query={query} onQueryChange={setQuery} onClearSearch={() => setQuery('')} {...ctl.toolbar} />
        {file.isError ? <LoadError what="this table" table onRetry={() => void file.refetch()} />
          : fixture ? <FixturePageTable key={stage} onRowClick={(r: { id: string }) => setOpen(r.id)} onViewRows={(rs: { id: string }[]) => setViewIds(rs.map((r) => String(r.id)))} fixture={fixture} query={query} onClearSearch={() => setQuery('')} page={page} onPageChange={setPage} {...ctl.tableProps} />
          : <DataTable variant="page" loading columns={LOADING_COLUMNS} rows={[]} />}
      </PaxCard>
      {ctl.overlays}
      {open ? <SaPeek source="track" id={open} ids={viewIds ?? fixture?.rows.map((r) => String(r.id)) ?? []} onChange={setOpen} onClose={() => setOpen(null)} /> : null}
      {toast ? <Toast message={toast} open autoClose onClose={() => setToast(null)} /> : null}
    </ListPage>
  );
};
