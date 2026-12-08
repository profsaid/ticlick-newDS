import { MessagePage } from '@/components/templates/MessagePage';
import { Icon } from '@/components/atoms/Icon';

/**
 * The signed-in user's role has no view permission for this module.
 * [OUT OF SCOPE – suggestion] — the prototype has no such page (everyone is Admin); placeholder copy until it is designed.
 */
export function NoAccess() {
  return (
    <MessagePage route="notfound" layout="centered">
      <span className="w-16 h-16 rounded-full bg-primary-50 inline-flex items-center justify-center"><Icon name="v:info" size={28} color="var(--c-primary-1000)" /></span>
      <h1 className="text-xl font-semibold text-grey-1000">You don't have access to this page</h1>
      <p className="text-sm text-grey-600 max-w-sm">Ask an admin of your agency to give your role access.</p>
    </MessagePage>
  );
}
