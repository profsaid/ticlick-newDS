import { Icon } from '@/components/atoms/Icon';
import { LockedStageEmpty } from '@/components/molecules/EmptyState';

export interface VisaInfoTabProps {
  /** The Visa stage is unlocked. */
  unlocked?: boolean;
  onUnlock?: () => void;
}

/** Visa Info tab: locked = padlock empty state with "Unlock Stage"; unlocked = a card saying the participant can submit their visa information. */
export function VisaInfoTab({ unlocked, onUnlock }: VisaInfoTabProps) {
  if (unlocked) {
    return (
      <>
        <h2 className="text-base font-medium text-grey-900 mb-4">Visa Info</h2>
        <div className="card !rounded-xl p-6 flex items-center gap-4">
          <span className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center"><Icon name="v:tickCircle" size={24} color="var(--c-green-500)" /></span>
          <div><div className="font-semibold text-grey-1000">Visa stage unlocked</div><div className="text-sm text-grey-600">The participant can now submit their visa information.</div></div>
        </div>
      </>
    );
  }
  return (
    <>
      <h2 className="text-base font-medium text-grey-900">Visa Info</h2>
      <LockedStageEmpty onAction={onUnlock} />
    </>
  );
}
