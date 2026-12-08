import { MessagePage } from '@/components/templates/MessagePage';
import { Button } from '@/components/atoms/Button';
import { Icon } from '@/components/atoms/Icon';

export interface NotFoundProps {
  /** The unknown route (prototype `S.nfPath`). */
  path?: string;
}

/** `#notfound` (any unknown hash) — `pgNotFound`. */
export const Default = ({ path = '' }: NotFoundProps) => (
  <MessagePage route="notfound" layout="centered">
    <span className="w-16 h-16 rounded-full bg-primary-50 inline-flex items-center justify-center"><Icon name="v:search" size={28} color="var(--c-primary-1000)" /></span>
    <h1 className="text-xl font-semibold text-grey-1000">Page not found</h1>
    <p className="text-sm text-grey-600 max-w-sm">There's no page at <b className="text-grey-900">#{path}</b>. It may have moved, or the link is wrong.</p>
    <Button size="40" onClick={() => { location.hash = 'leads'; }}>Go to Leads</Button>
  </MessagePage>
);
