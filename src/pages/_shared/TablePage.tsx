import type { ReactNode } from 'react';
import { DataTable } from '@/components/organisms/DataTable';
import { TableToolbar, type TableToolbarProps } from '@/components/organisms/TableToolbar';
import { Button } from '@/components/atoms/Button';
import { Icon } from '@/components/atoms/Icon';
import { fixtureColumns, fixtureRows, type TableFixture, type FixtureTableRow } from './cells';

export interface FixtureTableProps {
  /** Rows and columns extracted from the prototype page (`src/pages/fixtures/*.json`). */
  fixture: TableFixture;
  /** Add button label (the prototype's `opts.add`). */
  add?: string;
  /** Export button before Add. */
  exportBtn?: boolean;
  /** Overrides for the toolbar. */
  toolbar?: Partial<TableToolbarProps>;
}

/** The table card of an `npTbl` / `objTbl` list: `TableToolbar` (leads variant) + `DataTable`. */
export function FixtureTable({ fixture, add, exportBtn, toolbar }: FixtureTableProps) {
  const T = DataTable as unknown as (p: Record<string, unknown>) => JSX.Element;
  return (
    <T
      variant="full"
      columns={fixtureColumns(fixture)}
      rows={fixtureRows(fixture) as FixtureTableRow[]}
      toolbar={<TableToolbar variant="leads" addLabel={add ?? ''} extra={exportBtn ? <Button variant="white"><Icon name="v:export" size={18} color="var(--c-secondary-1000)" />Export</Button> : undefined} {...toolbar} />}
    />
  );
}
export type { ReactNode };
