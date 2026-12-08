import { defineRoutes } from '@crm/app/routes';

/** Screens of the tasks feature. Path = the prototype route (after `#`). */
export const tasksRoutes = defineRoutes('tasks', [
  { path: 'tasks', page: () => import('./pages/Tasks').then((m) => m.Default) },
]);
