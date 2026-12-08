import { defineRoutes } from '@crm/app/routes';

/** Screens of the accounting feature. Path = the prototype route (after `#`). */
export const accountingRoutes = defineRoutes('accounting', [
  { path: 'accounting', page: () => import('./pages/Accounting').then((m) => m.Invoices) },
  { path: 'commissions', page: () => import('./pages/Commissions').then((m) => m.Default) },
]);
