import type { ResourceKey } from '@ticlick/mocks';
import { ApiError, type ResourceData, type TiclickApi } from './api';

/**
 * How the mock answers. Pick it with `?mock=` in the URL, before the hash — e.g. `/?mock=error#tasks`:
 * - `ok` (default): the sample data after a short delay
 * - `slow`: the sample data after 2.5 s (to look at loading states)
 * - `empty`: every list comes back with no rows (empty states)
 * - `error`: every request fails (error states)
 */
export type MockMode = 'ok' | 'slow' | 'empty' | 'error';

export interface MockApiOptions {
  mode?: MockMode;
  /** Delay before answering, in ms. Default 0 (`slow`: 2500). */
  latency?: number;
}

export function mockModeFromUrl(search = typeof location === 'undefined' ? '' : location.search): MockMode {
  const m = new URLSearchParams(search).get('mock');
  return m === 'slow' || m === 'empty' || m === 'error' ? m : 'ok';
}

/** Same resource with no rows: `{ rows: [] }` for page fixtures, `[]` for plain lists. */
function emptyOf<T>(data: T): T {
  if (Array.isArray(data)) return [] as T;
  if (data && typeof data === 'object' && Array.isArray((data as { rows?: unknown }).rows)) return { ...data, rows: [] };
  return data;
}

/** The API backed by packages/mocks. The sample files load as their own chunk the first time a screen asks for data. */
export function createMockApi({ mode = 'ok', latency }: MockApiOptions = {}): TiclickApi {
  const wait = latency ?? (mode === 'slow' ? 2500 : 0) /* no fake wait: the data is in the app, like the prototype */;
  const load = (resource: ResourceKey) => import('@ticlick/mocks').then((m) => m.loadResource(resource));
  return {
    async get<K extends ResourceKey>(resource: K): Promise<ResourceData<K>> {
      if (wait) await new Promise((r) => setTimeout(r, wait));
      if (mode === 'error') throw new ApiError(resource, 'The server did not answer. Try again.', 503);
      const data = structuredClone(await load(resource)) as ResourceData<K>;
      return mode === 'empty' ? emptyOf(data) : data;
    },
  };
}
