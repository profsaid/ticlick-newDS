import { defineRoutes } from '@crm/app/routes';

/** Screens of the settings feature. Path = the prototype route (after `#`). */
export const settingsRoutes = defineRoutes('settings', [
  { path: 'settings', page: () => import('./pages/Settings').then((m) => m.OrganizationInfo) },
  { path: 'brand-theme', page: () => import('./pages/BrandTheme').then((m) => m.Default) },
]);
