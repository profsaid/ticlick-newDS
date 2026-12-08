import { defineRoutes } from '@crm/app/routes';

/** Screens of the leads feature. Path = the prototype route (after `#`). */
export const leadsRoutes = defineRoutes('leads', [
  { path: 'leads', page: () => import('./pages/Leads').then((m) => m.Default) },
  { path: 'leads/follow-ups', page: () => import('./pages/FollowUps').then((m) => m.Default) },
  { path: 'lead', page: () => import('./pages/LeadProfile').then((m) => m.Default) },
  { path: 'lead/:id', page: () => import('./pages/LeadProfile').then((m) => m.Default) },
]);
