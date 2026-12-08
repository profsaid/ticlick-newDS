import { defineRoutes } from '@crm/app/routes';

/** Screens of the schools feature. Path = the prototype route (after `#`). */
export const schoolsRoutes = defineRoutes('schools', [
  { path: 'sa/schools', page: () => import('./pages/SaSchools').then((m) => m.Default) },
  { path: 'sa/majors', page: () => import('./pages/SaMajors').then((m) => m.Default) },
], { plan: 'studyAbroad' });
