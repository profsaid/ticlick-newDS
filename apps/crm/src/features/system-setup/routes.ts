import { defineRoutes } from '@crm/app/routes';

/** Screens of the system-setup feature. Path = the prototype route (after `#`). */
export const systemSetupRoutes = defineRoutes('system-setup', [
  { path: 'core/creation', page: () => import('./pages/CoreCreation').then((m) => m.Default) },
  { path: 'core/application', page: () => import('./pages/CoreApplication').then((m) => m.Default) },
  { path: 'core/documents', page: () => import('./pages/CoreDocuments').then((m) => m.Default) },
  { path: 'core/review', page: () => import('./pages/CoreReview').then((m) => m.Default) },
]);
