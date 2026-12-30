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

/** The page card of `paxPage` / `trackPage`: `card mt-6 overflow-hidden` holding tabs, toolbar and the `page` table. */
export function PaxCard({ className = 'mt-6', children, onClickCapture }: { className?: string; children: ReactNode; /** Row buttons the page handles itself (a wrapper around the table would break its full-height layout). */ onClickCapture?: (e: React.MouseEvent) => void }) {
  return <Card className={`${className} overflow-hidden`} onClickCapture={onClickCapture}>{children}</Card>;
}

/** `DataTable` (page variant) of a resource (read through the data layer) or of a fixture. */
export function FixturePageTable({ fixture, settingsKey, groupColumns, ...rest }: { /** Hidden columns that only serve Group by. */ groupColumns?: unknown[]; fixture: ResourceKey | TableFixture; /** Columns drawer of this table (`openColumnSettings(settingsKey)`). */ settingsKey?: string } & Record<string, unknown>) {
  const T = DataTable as unknown as (p: Record<string, unknown>) => JSX.Element;
  const q = useTableFixture(fixture);
  const table = (settingsKey ?? `page:${location.hash.split('?')[0]}`).split(':').slice(0, 2).join(':'); /* SA tracker keys add the tab: `page:sa/tracker:Shortlist` */
  const cols = useMemo(() => (q.fixture ? protoSort(table, fixtureColumns(q.fixture)) : LOADING_COLUMNS), [q.fixture, table]);
  const removed = useRecEdits(removedScope());
  const cs = useColumnSettings<FixtureTableRow>(settingsKey ?? `page:${location.hash.split('?')[0]}`, cols as never);
  if (q.error) return <LoadError what="this table" table onRetry={q.retry} />;
  return <><T variant="page" loading={!q.fixture} columns={q.fixture ? (groupColumns ? [...cs.columns, ...(groupColumns as typeof cs.columns)] : cs.columns) : LOADING_COLUMNS} rows={q.fixture ? (fixtureRows(q.fixture) as FixtureTableRow[]).filter((r) => !removed[String(r.id)]?.gone) : []} {...rest} />{cs.drawer}</>;
}
