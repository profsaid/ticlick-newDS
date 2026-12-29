import { defineRoutes } from '@crm/app/routes';

/** Screens of the programs feature. Path = the prototype route (after `#`). */
export const programsRoutes = defineRoutes('programs', [
  { path: 'programs', page: () => import('./pages/ExchangePrograms').then((m) => m.Default) },
  { path: 'sa/programs', page: () => import('./pages/StudyAbroadPrograms').then((m) => m.Default) },
  { path: 'create/start', page: () => import('./pages/CreateStart').then((m) => m.Default) },
  { path: 'create/info', page: () => import('./pages/CreateInfo').then((m) => m.Default) },
  { path: 'create/stages', page: () => import('./pages/CreateStages').then((m) => m.Default) },
  { path: 'create/application', page: () => import('./pages/CreateApplication').then((m) => m.Default) },
  { path: 'create/documents', page: () => import('./pages/CreateDocuments').then((m) => m.Default) },
  { path: 'create/review', page: () => import('./pages/CreateReview').then((m) => m.Default) },
  { path: 'sa/create/schools', page: () => import('./pages/SaCreateSchools').then((m) => m.Default) },
]);
