import { useMemo, useState } from 'react';
import { ListPage } from '@/components/templates/ListPage';
import { ProgramSwitcher } from '@/components/molecules/ProgramSwitcher';
import { Toast } from '@/components/molecules/Toast';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { DataTable } from '@/components/organisms/DataTable';
import { PaxCard, FixturePageTable } from './PaxCard';
import { LOADING_COLUMNS } from './useTableFixture';
import { LoadError } from '@crm/shared/states/LoadError';
import { useProgram } from '@crm/shared/program/useProgram';
import { useResource, type ResourceKey } from '@crm/data';
import type { TableFixture } from './cells';

type Cell = Record<string, unknown>;
const txt = (c: Cell | undefined) => String(c?.name ?? c?.t ?? c?.v ?? '').toLowerCase();
export const programSlug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** The prototype's search on the participant tables (`paxRows`): name, code, email and phone. */
export const matchingParticipants = (fx: TableFixture, query: string): TableFixture => {
  const q = query.trim().toLowerCase();
  if (!q) return fx;
  return { ...fx, rows: fx.rows.filter((r) => [txt(r.cells[0]), String((r.cells[0] as Cell).sub ?? '').toLowerCase(), txt(r.cells[1]), txt(r.cells[2])].some((v) => v.includes(q))) } as TableFixture;
};

/**
 * A Cultural Exchange page that is one participant table per program (`paxPage`: Placements, Documents): the program switcher in the status bar, search,
 * and the program's every row read from `<resource>__<program>`. Changing the program loads that program's file and starts on page 1 with an empty search.
 */
export function ProgramTablePage({ route, resource, countKey }: { route: string; resource: string; countKey: string }) {
  const { programs, program, counts, defaultProgram, setProgram, setDefault } = useProgram('ce', countKey);
  const [toast, setToast] = useState<string | null>(null);
  const [query, setQueryRaw] = useState('');
  const [page, setPage] = useState(1);
  const setQuery = (q: string) => { setQueryRaw(q); setPage(1); } /* a new search starts on page 1, as the prototype does */;
  const file = useResource(`${resource}__${programSlug(program)}` as ResourceKey);
  const data = file.data as unknown as TableFixture | undefined;
  const fixture = useMemo(() => (data ? matchingParticipants(data, query) : undefined), [data, query]);
  return (
    <ListPage route={route} chips={<ProgramSwitcher programs={programs} value={program} counts={counts} defaultProgram={defaultProgram} onDefaultChange={setDefault} onApplied={setToast}
      onChange={(p) => { setProgram(p); setPage(1); setQueryRaw(''); }} />}>
      <PaxCard>
        <TableToolbar variant="participants" addLabel="" showAdd={false} query={query} onQueryChange={setQuery} onClearSearch={() => setQuery('')} />
        {file.isError ? <LoadError what="this table" table onRetry={() => void file.refetch()} />
          : fixture ? <FixturePageTable key={program} fixture={fixture} query={query} onClearSearch={() => setQuery('')} page={page} onPageChange={setPage} />
          : <DataTable variant="page" loading columns={LOADING_COLUMNS} rows={[]} />}
      </PaxCard>
      {toast ? <Toast message={toast} open autoClose onClose={() => setToast(null)} /> : null}
    </ListPage>
  );
}
