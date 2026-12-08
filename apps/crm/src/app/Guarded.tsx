import type { ComponentType } from 'react';
import { useSession, useFlag, useCan } from './providers';
import type { AppRoute } from './routes';
import * as NoSubscription from '@crm/features/study-abroad/pages/NoSubscription';
import * as NotFound from './pages/NotFound';
import { NoAccess } from './pages/NoAccess';

const NoSub = NoSubscription.Default;

/** Shows the page only when the agency's plan, the feature flag and the user's permissions allow it. */
export function Guarded({ route, page: Page }: { route: AppRoute; page: ComponentType }) {
  const { plan } = useSession();
  const flagOn = useFlag(route.flag ?? 'exitStatus');
  const allowed = useCan(`view:${route.module}`);
  if (route.flag && !flagOn) return <NotFound.Default />;
  if (route.plan === 'studyAbroad' && !plan.studyAbroad) return <NoSub />;
  if (!allowed) return <NoAccess />;
  return <Page />;
}
