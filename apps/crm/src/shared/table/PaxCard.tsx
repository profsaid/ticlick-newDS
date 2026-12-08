import type { ReactNode } from 'react';
import { Card } from '@/components/molecules/Card';
import { DataTable } from '@/components/organisms/DataTable';
import { fixtureColumns, fixtureRows, type TableFixture } from './cells';
import { useTableFixture, LOADING_COLUMNS } from './useTableFixture';
import { LoadError } from '@crm/shared/states/LoadError';
import type { ResourceKey } from '@crm/data';

/** The page card of `paxPage` / `trackPage`: `card mt-6 overflow-hidden` holding tabs, toolbar and the `page` table. */
export function PaxCard({ className = 'mt-6', children }: { className?: string; children: ReactNode }) {
  return <Card className={`${className} overflow-hidden`}>{children}</Card>;
}

/** `DataTable` (page variant) of a resource (read through the data layer) or of a fixture. */
export function FixturePageTable({ fixture, ...rest }: { fixture: ResourceKey | TableFixture } & Record<string, unknown>) {
  const T = DataTable as unknown as (p: Record<string, unknown>) => JSX.Element;
  const q = useTableFixture(fixture);
  if (q.error) return <LoadError what="this table" table onRetry={q.retry} />;
  return <T variant="page" loading={!q.fixture} columns={q.fixture ? fixtureColumns(q.fixture) : LOADING_COLUMNS} rows={q.fixture ? fixtureRows(q.fixture) : []} {...rest} />;
}
