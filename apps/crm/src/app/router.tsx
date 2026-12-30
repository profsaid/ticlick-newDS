import { useMemo, type ReactNode } from 'react';
import { createHashRouter, Navigate, Outlet, useLocation, useParams } from 'react-router-dom';
import { ShellSlotsProvider, useShellSlots } from '@/components/organisms/AppShell';
import { swapMod } from '@crm/shared/wizard/wizardStore';
import { toRouteObject, type AppRoute } from './routes';
import { RouteError } from './RouteError';
import { WithAskTia } from './providers';
import { SaSubPeek } from './SaSubPeek';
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

/** The prototype serves these screens in both modules: `sa/<route>` shows the same page inside Study Abroad. */
const IN_BOTH = /^(dashboard|reminders|all-placements|host-companies|tasks|universities|announcements|system-users|accounting|commissions|settings|knowledge-center|programs|profile|create\/.+|core\/.+)(\/:.+)?$/;
const SA_ALIASES: AppRoute[] = ROUTES.filter((r) => IN_BOTH.test(r.path) && !ROUTES.some((x) => x.path === `sa/${r.path}`))
  .map((r) => ({ ...r, path: `sa/${r.path}`, plan: 'studyAbroad' }));

/** Prototype `REDIR`: Study Abroad has no leads of its own, and its Applications pages are the Tracker. */
const SA_REDIRECTS: Array<[string, string]> = [
  ['sa/leads', '/leads'], ['sa/leads/follow-ups', '/leads/follow-ups'], ['sa/lead', '/lead'], ['sa/lead/:id', '/lead/:id'],
  ['sa/applications', '/sa/tracker'], ['sa/participants', '/sa/tracker'], ['sa/school-applications', '/sa/tracker'],
];
function Redirect({ to }: { to: string }) {
  const { id } = useParams();
  return <Navigate to={to.replace(':id', id ?? '')} replace />;
}

/** Inside Study Abroad the shell shows a shared page as its `sa/` route (menu, title). */
function ModuleSlots({ children }: { children: ReactNode }) {
  const parent = useShellSlots();
  const sa = useLocation().pathname.startsWith('/sa/');
  const slots = useMemo(() => ({ ...parent, moduleRoute: sa ? (r: string) => (r.startsWith('sa/') ? r : `sa/${r}`) : undefined }), [parent, sa]);
  return <ShellSlotsProvider value={slots}>{children}</ShellSlotsProvider>;
}
function Root() {
  return <WithAskTia><ModuleSlots><Outlet /><SaSubPeek /></ModuleSlots></WithAskTia>;
}
function Unknown() {
  return <NotFound.Default path={useLocation().pathname.replace(/^\//, '')} />;
}

/** Hash routes, like the prototype: `#leads`, `#sa/tracker`, `#profile/<id>`. The prototype's default page is Leads. */
/* The prototype's addresses are `#route`; the hash router writes `#/route` (and reads both). Drop the slash as it writes. */
for (const m of ['pushState', 'replaceState'] as const) {
  const write = window.history[m].bind(window.history);
  window.history[m] = (state, unused, url) => write(state, unused, typeof url === 'string' ? url.replace('#/', '#') : url);
}

export const router = createHashRouter([
  {
    path: '/',
    element: <Root />,
    errorElement: <RouteError />,
    children: [{ index: true, element: <Navigate to="/leads" replace /> }, ...[...ROUTES, ...SA_ALIASES].map(toRouteObject), ...SA_REDIRECTS.map(([path, to]) => ({ path, element: <Redirect to={to} /> })), { path: '*', element: <Unknown /> }],
  },
]);

/* the module's state is swapped before the new page renders */
const modOf = (path: string) => (path.startsWith('/sa/') ? 'sa' : 'ex');
swapMod(modOf(router.state.location.pathname));
router.subscribe((s) => swapMod(modOf((s.navigation.location ?? s.location).pathname)));
