import { DataTable, type DataTableProps, type TableRow } from '@/components/organisms/DataTable';
import { useResource, type ResourceKey } from '@crm/data';
import { LoadError } from '@crm/shared/states/LoadError';

export type ResourceDataTableProps<R extends TableRow> = { resource: ResourceKey } & Omit<DataTableProps<R>, 'rows' | 'loading'>;

/** DataTable whose rows come from the data layer: skeleton rows while loading, the table's own empty state, LoadError on failure. */
export function ResourceDataTable<R extends TableRow>({ resource, ...props }: ResourceDataTableProps<R>) {
  const q = useResource(resource);
  const T = DataTable as unknown as (p: DataTableProps<R>) => JSX.Element;
  if (q.isError) return <LoadError what="this table" table onRetry={() => void q.refetch()} />;
  return <T {...(props as DataTableProps<R>)} rows={(q.data ?? []) as unknown as R[]} loading={q.isPending} />;
}
