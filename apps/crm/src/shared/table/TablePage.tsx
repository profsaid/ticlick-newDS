import { useMemo, type MouseEvent, type ReactNode } from 'react';
import { DataTable } from '@/components/organisms/DataTable';
import { TableToolbar, type TableToolbarProps } from '@/components/organisms/TableToolbar';
import { Button } from '@/components/atoms/Button';
import { Icon } from '@/components/atoms/Icon';
import { fixtureColumns, fixtureRows, type TableFixture, type FixtureTableRow } from './cells';
import { useTableFixture, LOADING_COLUMNS } from './useTableFixture';
import { LoadError } from '@crm/shared/states/LoadError';
import type { ResourceKey } from '@crm/data';
import { useTableControls, type ControlsSpec } from './useTableControls';
import { LIST_CONTROLS } from './controls';
import { useColumnSettings } from './useColumnSettings';
import { protoToastClick } from '@crm/shared/toast/toast';

const NONE: ControlsSpec = { filters: [], groups: [] };

export interface FixtureTableProps {
  /** The table's resource (read through the data layer, with loading / error / empty states) or the rows and columns themselves. */
  fixture: ResourceKey | TableFixture;
  /** Add button label (the prototype's `opts.add`). */
  add?: string;
  /** Export button before Add. */
  exportBtn?: boolean;
  /** Overrides for the toolbar. */
  toolbar?: Partial<TableToolbarProps>;
  /** Rows worked out at run time on top of the resource's columns (Accounting reads the invoice ledger). `undefined` = still loading. Keep it stable between renders. */
  map?: (fixture: TableFixture) => TableFixture | undefined;
  /** A page's own capture click, run before the sample buttons' (it can stop the event). */
  onClickCapture?: (e: MouseEvent) => void;
}

/** The table card of an `npTbl` / `objTbl` list: `TableToolbar` (leads variant) + `DataTable`. */
export function FixtureTable({ fixture, add, exportBtn, toolbar, map, onClickCapture }: FixtureTableProps) {
  const T = DataTable as unknown as (p: Record<string, unknown>) => JSX.Element;
  const raw = useTableFixture(fixture);
  const fx = useMemo(() => (map && raw.fixture ? map(raw.fixture) : raw.fixture), [map, raw.fixture]);
  const q = { ...raw, fixture: fx };
  const spec = typeof fixture === 'string' ? LIST_CONTROLS[fixture] : undefined;
  const ctl = useTableControls(q.fixture, spec ?? NONE);
  const cs = useColumnSettings<FixtureTableRow>(`fx:${typeof fixture === 'string' ? fixture : 'inline'}`, q.fixture ? fixtureColumns(q.fixture) : LOADING_COLUMNS as never);
  if (q.error) return <div className="card"><LoadError what="this table" table onRetry={q.retry} /></div>;
  /* the card stays the last child of `.tbl-page` (it fills the page, its pager stays at the bottom), so the drawers come before it */
  return (
    <>
    {spec ? ctl.overlays : null}
    {cs.drawer}
    <T
      onClickCapture={(e: MouseEvent) => { onClickCapture?.(e); if (!e.isPropagationStopped()) protoToastClick(e, { add }); }}
      variant="full"
      loading={!q.fixture}
      columns={q.fixture ? cs.columns : LOADING_COLUMNS}
      rows={q.fixture ? (fixtureRows(q.fixture) as FixtureTableRow[]) : []}
      toolbar={<TableToolbar variant="leads" addLabel={add ?? ''} showAdd={!!add} extra={exportBtn ? <Button variant="white"><Icon name="v:export" size={18} color="var(--c-secondary-1000)" />Export</Button> : undefined} {...(spec ? ctl.toolbar : {})} onSettings={cs.onSettings} {...toolbar} />}
      {...(spec ? ctl.tableProps : {})}
    />
    </>
  );
}
export type { ReactNode };
