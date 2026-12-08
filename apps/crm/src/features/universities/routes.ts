import { defineRoutes } from '@crm/app/routes';

/** Screens of the universities feature. Path = the prototype route (after `#`). */
export const universitiesRoutes = defineRoutes('universities', [
  { path: 'universities', page: () => import('./pages/Universities').then((m) => m.Default) },
]);
