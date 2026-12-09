import { useMemo } from 'react';
import { DataTable, type DataTableProps, type TableRow } from '@/components/organisms/DataTable';
import { useResource, type ResourceKey } from '@crm/data';
import { LoadError } from '@crm/shared/states/LoadError';

export type ResourceDataTableProps<R extends TableRow> = {
  resource: ResourceKey;
  /** Which of the resource's records the table shows (e.g. Leads hides the archived ones). Default: all. */
  select?: (rows: R[]) => R[];
} & Omit<DataTableProps<R>, 'rows' | 'loading'>;

/** DataTable whose rows come from the data layer: skeleton rows while loading, the table's own empty state, LoadError on failure. */
export function ResourceDataTable<R extends TableRow>({ resource, select, ...props }: ResourceDataTableProps<R>) {
  const q = useResource(resource);
  const rows = useMemo(() => { const all = (q.data ?? []) as unknown as R[]; return select ? select(all) : all; }, [q.data, select]);
  const T = DataTable as unknown as (p: DataTableProps<R>) => JSX.Element;
  if (q.isError) return <LoadError what="this table" table onRetry={() => void q.refetch()} />;
  return <T {...(props as DataTableProps<R>)} rows={rows} loading={q.isPending} />;
}
