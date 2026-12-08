import { useQuery } from '@tanstack/react-query';
import type { ResourceKey } from '@ticlick/mocks';
import { useApi, type ResourceData } from './api';

/** Query key of a resource — the same key everywhere, so a change in one place refreshes every screen that shows it. */
export const resourceKey = (resource: ResourceKey) => ['resource', resource] as const;

/** Read a resource through the data layer. Returns TanStack Query's result: `isPending`, `isError`, `data`, `refetch` … */
export function useResource<K extends ResourceKey>(resource: K, { enabled = true }: { enabled?: boolean } = {}) {
  const api = useApi();
  return useQuery<ResourceData<K>, Error>({ queryKey: resourceKey(resource), queryFn: () => api.get(resource), enabled });
}
