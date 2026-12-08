import { defineRoutes } from '@crm/app/routes';

/** Screens of the dashboard feature. Path = the prototype route (after `#`). */
export const dashboardRoutes = defineRoutes('dashboard', [
  { path: 'dashboard', page: () => import('./pages/Dashboard').then((m) => m.LeadManagementTab) },
]);
