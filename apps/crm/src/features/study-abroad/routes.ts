import { defineRoutes } from '@crm/app/routes';

/** Screens of the study-abroad feature. Path = the prototype route (after `#`). */
export const studyAbroadRoutes = defineRoutes('study-abroad', [
  { path: 'sa/tracker', page: () => import('./pages/SaTracker').then((m) => m.Default) },
  { path: 'sa/documents', page: () => import('./pages/SaDocuments').then((m) => m.Default) },
  { path: 'sa/profile', page: () => import('./pages/StudentProfile').then((m) => m.Default) },
  { path: 'sa/profile/:id', page: () => import('./pages/StudentProfile').then((m) => m.Default) },
  { path: 'sa/finder/:screen?', screens: /^(finder|compare|builder|preview|proposal(-.+)?|program-.+)$/, page: () => import('./pages/ProgramFinder').then((m) => m.Routed) },
  { path: 'sa/catalog/:screen?', screens: /^(schools|setup|school-.+)$/, page: () => import('./pages/CatalogSetup').then((m) => m.Routed) },
], { plan: 'studyAbroad' });
