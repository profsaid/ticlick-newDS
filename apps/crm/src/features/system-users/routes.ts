import { defineRoutes } from '@crm/app/routes';

/** Screens of the system-users feature. Path = the prototype route (after `#`). */
export const systemUsersRoutes = defineRoutes('system-users', [
  { path: 'system-users', page: () => import('./pages/SystemUsers').then((m) => m.Staff) },
]);
