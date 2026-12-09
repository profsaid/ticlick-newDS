import { defineRoutes } from '@crm/app/routes';

/** Screens of the cultural-exchange feature. Path = the prototype route (after `#`). */
export const culturalExchangeRoutes = defineRoutes('cultural-exchange', [
  { path: 'tracker', page: () => import('./pages/CeTracker').then((m) => m.Default) },
  { path: 'tracker/pending', page: () => import('./pages/CeTracker').then((m) => m.ExitedPending) },
  { path: 'documents', page: () => import('./pages/CeDocuments').then((m) => m.Default) },
  { path: 'placements', page: () => import('./pages/CePlacements').then((m) => m.Default) },
  { path: 'applications', page: () => import('./pages/CeApplications').then((m) => m.Default) },
  { path: 'all-participants', page: () => import('./pages/CeAllParticipants').then((m) => m.Default) },
  { path: 'profile', page: () => import('./pages/ParticipantProfile').then((m) => m.Default) },
  { path: 'profile/:id', page: () => import('./pages/ParticipantProfile').then((m) => m.Default) },
]);
