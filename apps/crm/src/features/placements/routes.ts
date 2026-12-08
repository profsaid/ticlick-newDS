import { defineRoutes } from '@crm/app/routes';

/** Screens of the placements feature. Path = the prototype route (after `#`). */
export const placementsRoutes = defineRoutes('placements', [
  { path: 'all-placements', page: () => import('./pages/ViewPlacements').then((m) => m.Default) },
  { path: 'host-companies', page: () => import('./pages/ViewPlacements').then((m) => m.HostCompanies) },
]);
