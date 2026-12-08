import { EmptyState } from '@/components/molecules/EmptyState';
import { Button } from '@/components/atoms/Button';

export interface LoadErrorProps {
  /** What failed to load, in the page's words ("tasks", "this page"). */
  what?: string;
  /** Request again. */
  onRetry?: () => void;
  /** Inside a table card (`table`) or a whole page. */
  table?: boolean;
}

/**
 * Error state for data that did not load. [OUT OF SCOPE – suggestion] — the prototype has no error state (rules doc, "Known gaps");
 * this copy and layout are a placeholder built from the design-system EmptyState until Saeed designs it.
 */
export function LoadError({ what = 'this page', onRetry, table }: LoadErrorProps) {
  return (
    <EmptyState
      icon="v:info"
      table={table}
      title={`Couldn't load ${what}`}
      description="Check your connection, then try again."
      actions={onRetry ? <Button size="40" variant="white" onClick={onRetry}>Try again</Button> : undefined}
      role="alert"
    />
  );
}
