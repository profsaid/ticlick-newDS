import { defineRoutes } from '@crm/app/routes';

/** Screens of the announcements feature. Path = the prototype route (after `#`). */
export const announcementsRoutes = defineRoutes('announcements', [
  { path: 'announcements', page: () => import('./pages/Announcements').then((m) => m.Default) },
]);
