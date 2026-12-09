import { createContext, useContext } from 'react';
import type { LAZY, RESOURCES, ResourceKey } from '@ticlick/mocks';

/** What a resource returns. Today: the shape of its sample file in packages/mocks/data. A real backend keeps the same contract. */
export type ResourceData<K extends ResourceKey> = K extends keyof typeof RESOURCES ? (typeof RESOURCES)[K] : K extends keyof typeof LAZY ? unknown[] : never;

/** The only door between the screens and the data. Screens call hooks (useResource …); hooks call this; nothing else reads packages/mocks. */
export interface TiclickApi {
  /** Read one resource. Rejects with ApiError when the request fails. */
  get<K extends ResourceKey>(resource: K): Promise<ResourceData<K>>;
}

/** A failed request, with the resource and a message the page can show. */
export class ApiError extends Error {
  constructor(public resource: ResourceKey, message: string, public status = 500) {
    super(message);
    this.name = 'ApiError';
  }
}

export const ApiContext = createContext<TiclickApi | null>(null);

/** The API of the nearest ApiProvider (app/providers.tsx). */
export function useApi(): TiclickApi {
  const api = useContext(ApiContext);
  if (!api) throw new Error('useApi() needs <AppProviders> (apps/crm/src/app/providers.tsx) above it.');
  return api;
}
