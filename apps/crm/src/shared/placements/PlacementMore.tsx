import { DropdownMenu } from '@/components/molecules/DropdownMenu';

/** The bulk bar's More menu of the Tracker and Placements (prototype `paxMore`): Assign placements. */
export function PlacementMore({ anchor, onClose, onPick }: { anchor: HTMLElement; onClose: () => void; onPick: () => void }) {
  return <DropdownMenu anchor={anchor} items={[{ label: 'Assign placements', icon: 'vx:building' }]} search={false} onClose={onClose} onPick={onPick} />;
}
