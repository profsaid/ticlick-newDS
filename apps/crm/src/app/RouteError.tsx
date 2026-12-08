import { useRouteError } from 'react-router-dom';
import { MessagePage } from '@/components/templates/MessagePage';
import { LoadError } from '@crm/shared/states/LoadError';

/** A page that crashed or whose code did not load. Keeps the shell so the user can go elsewhere. */
export function RouteError() {
  const err = useRouteError();
  if (import.meta.env.DEV) console.error(err); // eslint-disable-line no-console
  const route = location.hash.replace(/^#\/?/, '').split('?')[0] || 'leads';
  return (
    <MessagePage route={route} layout="centered">
      <LoadError onRetry={() => location.reload()} />
    </MessagePage>
  );
}
