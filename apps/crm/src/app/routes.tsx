import type { ComponentType } from 'react';
import type { RouteObject } from 'react-router-dom';
import type { FlagKey } from './flags';
import type { Module } from './permissions';
import { Guarded } from './Guarded';
import { RouteError } from './RouteError';

/** One screen of the CRM. Every feature lists its screens in `features/<feature>/routes.tsx`; app/router.tsx joins them. */
export interface AppRoute {
  /** The prototype route — the part after `#` (`leads`, `sa/tracker`, `profile/:id`). Same URLs as the prototype. */
  path: string;
  /** Inner screens a `:screen?` path accepts; anything else is "Page not found". */
  screens?: RegExp;
  /** Feature the screen belongs to (its view permission). */
  module: Module;
  /** The page component, loaded with its feature's chunk. */
  page: () => Promise<ComponentType>;
  /** The screen needs a module of the agency's plan; without it the "not in your plan" page shows. */
  plan?: 'studyAbroad';
  /** The screen is built but not approved: shown only when this flag is on. */
  flag?: FlagKey;
}

/** `defineRoutes('leads', [...])` — the routes of one feature, with its module filled in. */
export function defineRoutes(module: Module, routes: Omit<AppRoute, 'module'>[], defaults: Partial<AppRoute> = {}): AppRoute[] {
  return routes.map((r) => ({ ...defaults, ...r, module }));
}

/** An AppRoute as a react-router route: lazy page, guarded by plan / flag / permission, with the page error state. */
export function toRouteObject(r: AppRoute): RouteObject {
  return {
    path: r.path,
    errorElement: <RouteError />,
    lazy: async () => {
      const Page = await r.page();
      return { Component: () => <Guarded route={r} page={Page} /> };
    },
  };
}
