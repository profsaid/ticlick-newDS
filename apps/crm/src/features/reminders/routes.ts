import { defineRoutes } from '@crm/app/routes';

/** Screens of the reminders feature. Path = the prototype route (after `#`). */
export const remindersRoutes = defineRoutes('reminders', [
  { path: 'reminders', page: () => import('./pages/Reminders').then((m) => m.Overview_) },
]);
