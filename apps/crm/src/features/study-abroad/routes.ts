import { defineRoutes } from '@crm/app/routes';

/** Screens of the study-abroad feature. Path = the prototype route (after `#`). */
export const studyAbroadRoutes = defineRoutes('study-abroad', [
  { path: 'sa/tracker', page: () => import('./pages/SaTracker').then((m) => m.Default) },
  { path: 'sa/documents', page: () => import('./pages/SaDocuments').then((m) => m.Default) },
  { path: 'sa/applications', page: () => import('./pages/SaApplications').then((m) => m.Default) },
  { path: 'sa/school-applications', page: () => import('./pages/SaSchoolApplications').then((m) => m.Default) },
  { path: 'sa/profile', page: () => import('./pages/StudentProfile').then((m) => m.Default) },
  { path: 'sa/profile/:id', page: () => import('./pages/StudentProfile').then((m) => m.Default) },
  { path: 'sa/finder', page: () => import('./pages/StudyAbroadApp').then((m) => m.ProgramFinder) },
  { path: 'sa/catalog', page: () => import('./pages/StudyAbroadApp').then((m) => m.CatalogSetup) },
], { plan: 'studyAbroad' });
