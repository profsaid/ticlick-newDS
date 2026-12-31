import type { ComponentType } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { useSession, useFlags, useCan } from './providers';
import type { AppRoute } from './routes';
import * as NoSubscription from '@crm/features/study-abroad/pages/NoSubscription';
import * as NotFound from './pages/NotFound';
import { NoAccess } from './pages/NoAccess';

const NoSub = NoSubscription.Default;

/** Shows the page only when the agency's plan, the feature flag and the user's permissions allow it. */
export function Guarded({ route, page: Page }: { route: AppRoute; page: ComponentType }) {
  const { plan } = useSession();
  const flags = useFlags();
  const { screen } = useParams();
  const { pathname } = useLocation();
  const allowed = useCan(`view:${route.module}`);
  if (route.flag && !flags[route.flag]) return <NotFound.Default />;
  if (route.plan === 'studyAbroad' && !plan.studyAbroad) return <NoSub />;
  if (!allowed) return <NoAccess />;
  if (screen && route.screens && !route.screens.test(screen)) return <NotFound.Default path={pathname.replace(/^\//, '')} />;
  return <Page />;
}
