/** The Placement status of one participant (table cell and side-profile card): the pill / host company of `PlacementCell`, wired to the review popover, the drawer and the profile. */
import { useState } from 'react';
import { PlacementCell, PlacementReviewPopover } from '@/components/molecules/PlacementCell';
import { decidePlacement, openAssign, plCount, usePlEdits, type PlView } from './status';

export function PlacementStatusCell({ program, id, name, base, onOpenProfile }: { program: string; id: string; name: string; base: PlView; onOpenProfile?: () => void }) {
  const v = usePlEdits(program)[id]?.e?.pv ?? base;
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const waiting = v.state === 'Waiting approval';
  return (
    <span onClick={(e) => e.stopPropagation()} className="contents">
      <PlacementCell state={v.state} count={plCount(v)} approved={v.items?.[0]} name={name} open={waiting && !!anchor}
        onClick={waiting ? (e) => setAnchor(anchor ? null : e.currentTarget) : undefined}
        onPick={() => openAssign(program, [{ id, name, pv: v }])} onOpenProfile={onOpenProfile} />
      {waiting && anchor ? <PlacementReviewPopover anchor={anchor} name={name} items={v.items ?? []} state={v.state} onClose={() => setAnchor(null)}
        onApprove={(j) => { setAnchor(null); decidePlacement(program, id, name, v, j, true); }}
        onReject={(j) => { if (!(v.items ?? []).some((x, k) => k !== j && x.st !== 'Rejected')) setAnchor(null); decidePlacement(program, id, name, v, j, false); }} /> : null}
    </span>
  );
}
