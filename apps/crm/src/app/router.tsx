import { createHashRouter, Navigate, Outlet, useLocation } from 'react-router-dom';
import { toRouteObject, type AppRoute } from './routes';
import { RouteError } from './RouteError';
import { WithAskTia } from './providers';
import * as NotFound from './pages/NotFound';
import { leadsRoutes } from '@crm/features/leads/routes';
import { culturalExchangeRoutes } from '@crm/features/cultural-exchange/routes';
import { studyAbroadRoutes } from '@crm/features/study-abroad/routes';
import { schoolsRoutes } from '@crm/features/schools/routes';
import { programsRoutes } from '@crm/features/programs/routes';
import { systemSetupRoutes } from '@crm/features/system-setup/routes';
import { placementsRoutes } from '@crm/features/placements/routes';
import { dashboardRoutes } from '@crm/features/dashboard/routes';
import { tasksRoutes } from '@crm/features/tasks/routes';
import { remindersRoutes } from '@crm/features/reminders/routes';
import { universitiesRoutes } from '@crm/features/universities/routes';
import { announcementsRoutes } from '@crm/features/announcements/routes';
import { systemUsersRoutes } from '@crm/features/system-users/routes';
import { accountingRoutes } from '@crm/features/accounting/routes';
import { settingsRoutes } from '@crm/features/settings/routes';
import { knowledgeCenterRoutes } from '@crm/features/knowledge-center/routes';

/** Every screen of the CRM, feature by feature. A new feature adds its routes.tsx here — nothing else in app/ changes. */
export const ROUTES: AppRoute[] = [
  ...leadsRoutes, ...culturalExchangeRoutes, ...studyAbroadRoutes, ...schoolsRoutes, ...programsRoutes, ...systemSetupRoutes,
  ...placementsRoutes, ...dashboardRoutes, ...tasksRoutes, ...remindersRoutes, ...universitiesRoutes, ...announcementsRoutes,
  ...systemUsersRoutes, ...accountingRoutes, ...settingsRoutes, ...knowledgeCenterRoutes,
];

function Root() {
  return <WithAskTia><Outlet /></WithAskTia>;
}
function Unknown() {
  return <NotFound.Default path={useLocation().pathname.replace(/^\//, '')} />;
}

/** Hash routes, like the prototype: `#leads`, `#sa/tracker`, `#profile/<id>`. The prototype's default page is Leads. */
export const router = createHashRouter([
  {
    path: '/',
    element: <Root />,
    errorElement: <RouteError />,
    children: [{ index: true, element: <Navigate to="/leads" replace /> }, ...ROUTES.map(toRouteObject), { path: '*', element: <Unknown /> }],
  },
]);
