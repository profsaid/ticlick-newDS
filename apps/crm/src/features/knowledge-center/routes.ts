import { defineRoutes } from '@crm/app/routes';

/** Screens of the knowledge-center feature. Path = the prototype route (after `#`). */
export const knowledgeCenterRoutes = defineRoutes('knowledge-center', [
  { path: 'knowledge-center', page: () => import('./pages/KnowledgeCenter').then((m) => m.Default) },
]);
