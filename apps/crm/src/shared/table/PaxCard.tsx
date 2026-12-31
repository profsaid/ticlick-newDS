import { protoSort } from './protoSort';
import { useMemo } from 'react';
import { useColumnSettings } from './useColumnSettings';
import { removedScope, type FixtureTableRow } from './cells';
import { useRecEdits } from './fc';
import type { ReactNode } from 'react';
import { Card } from '@/components/molecules/Card';
import { DataTable } from '@/components/organisms/DataTable';
import { fixtureColumns, fixtureRows, type TableFixture } from './cells';
import { useTableFixture, LOADING_COLUMNS } from './useTableFixture';
import { LoadError } from '@crm/shared/states/LoadError';
import type { ResourceKey } from '@crm/data';

const PAX_PAGE = /^#(tracker|placements|documents)(\?|$)/;

/** The page card of `paxPage` / `trackPage`: `card mt-6 overflow-hidden` holding tabs, toolbar and the `page` table. */
export function PaxCard({ className = 'mt-6', children, onClickCapture }: { className?: string; children: ReactNode; /** Row buttons the page handles itself (a wrapper around the table would break its full-height layout). */ onClickCapture?: (e: React.MouseEvent) => void }) {
  return <Card className={`${className} overflow-hidden`} onClickCapture={onClickCapture}>{children}</Card>;
}

/** `DataTable` (page variant) of a resource (read through the data layer) or of a fixture. */
export function FixturePageTable({ fixture, settingsKey, groupColumns, presorted, ...rest }: { /** The host already sorted the rows: a header click only moves the arrow. */ presorted?: boolean; /** Hidden columns that only serve Group by. */ groupColumns?: unknown[]; fixture: ResourceKey | TableFixture; /** Columns drawer of this table (`openColumnSettings(settingsKey)`). */ settingsKey?: string } & Record<string, unknown>) {
  const T = DataTable as unknown as (p: Record<string, unknown>) => JSX.Element;
  const q = useTableFixture(fixture);
  const table = (settingsKey ?? `page:${location.hash.split('?')[0]}`).split(':').slice(0, 2).join(':'); /* SA tracker keys add the tab: `page:sa/tracker:Shortlist` */
  const cols = useMemo(() => (q.fixture ? protoSort(table, fixtureColumns(q.fixture)) : LOADING_COLUMNS), [q.fixture, table]);
  const removed = useRecEdits(removedScope());
  const cs = useColumnSettings<FixtureTableRow>(settingsKey ?? `page:${location.hash.split('?')[0]}`, cols as never);
  /* what the bulk bar did to the participants (`useBulkActions`): a stage move writes "Reached at", an undone delete puts them at the end */
  const end = useRecEdits('pax:end'), reached = useRecEdits('pax:reached');
  const shown = useMemo(() => {
    if (!q.fixture) return [];
    const at = q.fixture.cols.findIndex((c) => c.label === 'Reached at');
    const fx = at < 0 || !Object.keys(reached).length ? q.fixture : { ...q.fixture, rows: q.fixture.rows.map((r) => { const on = reached[r.id]?.on; if (!on) return r; const cells = r.cells.slice(); cells[at] = { ...cells[at], t: on } as never; return { ...r, cells }; }) };
    const list = (fixtureRows(fx) as FixtureTableRow[]).filter((r) => !removed[String(r.id)]?.gone);
    return PAX_PAGE.test(location.hash) && Object.keys(end).length ? list.sort((a, b) => Number(end[String(a.id)]?.n ?? 0) - Number(end[String(b.id)]?.n ?? 0)) : list;
  }, [q.fixture, removed, end, reached]);
  if (q.error) return <LoadError what="this table" table onRetry={q.retry} />;
  return <><T variant="page" loading={!q.fixture} columns={q.fixture ? (presorted ? cs.columns.map((c) => ({ ...c, sortValue: () => '' })) : groupColumns ? [...cs.columns, ...(groupColumns as typeof cs.columns)] : cs.columns) : LOADING_COLUMNS} rows={shown} {...rest} />{cs.drawer}</>;
}
