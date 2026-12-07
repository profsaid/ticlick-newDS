import type { ReactNode } from 'react';
import { Card } from '@/components/molecules/Card';
import { DataTable } from '@/components/organisms/DataTable';
import { fixtureColumns, fixtureRows, type TableFixture } from './cells';

/** The page card of `paxPage` / `trackPage`: `card mt-6 overflow-hidden` holding tabs, toolbar and the `page` table. */
export function PaxCard({ className = 'mt-6', children }: { className?: string; children: ReactNode }) {
  return <Card className={`${className} overflow-hidden`}>{children}</Card>;
}

/** `DataTable` (page variant) of a fixture. */
export function FixturePageTable({ fixture, ...rest }: { fixture: TableFixture } & Record<string, unknown>) {
  const T = DataTable as unknown as (p: Record<string, unknown>) => JSX.Element;
  return <T variant="page" columns={fixtureColumns(fixture)} rows={fixtureRows(fixture)} {...rest} />;
}
