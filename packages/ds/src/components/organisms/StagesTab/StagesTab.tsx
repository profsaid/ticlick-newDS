import { EmptyState } from '@/components/molecules/EmptyState';

export interface StagesTabProps {
  /** Overall progress shown in the title: `Stages (0%)`. */
  percent?: number;
  /** Heading of the empty card. */
  emptyTitle?: string;
  /** Text of the empty card. */
  emptyDescription?: string;
}

/** Stages tab. The prototype draws only the empty state: no stages started yet (0%). */
export function StagesTab({ percent = 0, emptyTitle = 'No Stages Found!', emptyDescription = 'The program stages appear here once the participant starts them.' }: StagesTabProps) {
  return (
    <>
      <h2 className="text-xl font-medium text-grey-1000 mb-4">Stages ({percent}%)</h2>
      <div className="card !rounded-xl"><EmptyState title={emptyTitle} description={emptyDescription} /></div>
    </>
  );
}
