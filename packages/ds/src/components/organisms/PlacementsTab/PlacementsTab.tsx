import { Icon } from '@/components/atoms/Icon';
import { EmptyState } from '@/components/molecules/EmptyState';

export interface PlacementsTabProps {
  emptyTitle?: string;
  emptyDescription?: string;
  onCreate?: () => void;
}

/** Placements tab: title, "Create Placement" and the empty card. The prototype draws only the empty state. */
export function PlacementsTab({ emptyTitle = 'No placements yet', emptyDescription = 'Create a placement to assign a host company.', onCreate }: PlacementsTabProps) {
  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-medium text-grey-1000">Placements</h2>
        <button type="button" className="btn btn-p h-10 px-4" onClick={onCreate}><Icon name="v:plus" size={18} />Create Placement</button>
      </div>
      <div className="card !rounded-xl"><EmptyState title={emptyTitle} description={emptyDescription} /></div>
    </>
  );
}
