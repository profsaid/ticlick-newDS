import { defineRoutes } from '@crm/app/routes';

/** Screens of the system-users feature. Path = the prototype route (after `#`). */
export const systemUsersRoutes = defineRoutes('system-users', [
  { path: 'system-users', page: () => import('./pages/SystemUsers').then((m) => m.Staff) },
  { path: 'partner/travel-gates', page: () => import('./pages/PartnerProfile').then((m) => m.TravelGates) },
  { path: 'partner/microsoft', page: () => import('./pages/PartnerProfile').then((m) => m.Microsoft) },
  { path: 'partner/nile-edu', page: () => import('./pages/PartnerProfile').then((m) => m.NileEdu) },
]);
