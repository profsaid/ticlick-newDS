import { useResource, type ResourceKey } from '@crm/data';
import type { DataTableColumn, TableRow } from '@/components/organisms/DataTable';
import { fixtureTabs, type TableFixture } from './cells';

/** Placeholder columns while a table loads: DataTable draws its skeleton rows under them. */
export const LOADING_COLUMNS: DataTableColumn<TableRow>[] = Array.from({ length: 8 }, (_, i) => ({ key: `loading-${i}`, label: '', width: i ? 160 : 240, render: () => null }));

export interface TableFixtureState {
  /** The table once it is there. */
  fixture?: TableFixture;
  /** The request failed. */
  error: boolean;
  /** Ask again after an error. */
  retry: () => void;
}

/** A table fixture given directly, or read through the data layer from its resource key. */
export function useTableFixture(fixture: ResourceKey | TableFixture): TableFixtureState {
  const isKey = typeof fixture === 'string';
  const q = useResource(isKey ? fixture : 'tasks', { enabled: isKey });
  if (!isKey) return { fixture, error: false, retry: () => undefined };
  return { fixture: q.data as unknown as TableFixture | undefined, error: q.isError, retry: () => void q.refetch() };
}

/** Tab row of a resource's table (`fixtureTabs`), empty while it loads. */
export function useFixtureTabs(resource: ResourceKey) {
  const { fixture } = useTableFixture(resource);
  return fixture ? fixtureTabs(fixture as Parameters<typeof fixtureTabs>[0]) : { items: [], active: '' };
}
