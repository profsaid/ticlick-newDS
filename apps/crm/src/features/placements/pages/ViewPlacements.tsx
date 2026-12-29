// Page `ViewPlacements` — one component per state; ../routes.ts says which one each route renders.
import { ListPage } from '@/components/templates/ListPage';
import type { MouseEvent } from 'react';
import { FixtureTable } from '@crm/shared/table/TablePage';
import { editPlacement, placementAt, placements } from '@crm/shared/placements/store';
import type { ResourceKey } from '@crm/data';

/* v1.14: Add Placement opens the 3-step form; the eye opens the preview, the pencil the same form filled in (prototype: a capture click on `#page`). */
function onPlacementClick(e: MouseEvent) {
  const b = (e.target as HTMLElement).closest('button'); if (!b || b.closest('[role=dialog],[role=menu],.pop2,.popover')) return;
  const go = (f: () => void) => { e.preventDefault(); e.stopPropagation(); f(); };
  if (b.textContent?.trim() === 'Add Placement') { go(() => placements.plForm()); return; }
  const k = b.getAttribute('aria-label'), tr = b.closest<HTMLElement>('tr[data-id]');
  if (!tr || (k !== 'eye' && k !== 'edit')) return;
  const t = placementAt(tr.dataset.id!); if (!t) return;
  go(() => {
    if (k === 'edit') { editPlacement(t); return; }
    const all = [...tr.parentElement!.querySelectorAll<HTMLElement>('tr[data-id]')].map((x) => placementAt(x.dataset.id!)).filter((x) => !!x);
    placements.plView(all, all.indexOf(t), { edit: editPlacement });
  });
}

/** `#all-placements` — `pgAllPlacements` (View Placements). */
export const Default = () => (
  <ListPage route="all-placements">
    <div style={{ display: 'contents' }} onClickCapture={onPlacementClick}>
      <FixtureTable fixture={'all-placements' satisfies ResourceKey} add="Add Placement" exportBtn />
    </div>
  </ListPage>
);
/** `#host-companies` — the Host Companies sub page of the same function. */
export const HostCompanies = () => <ListPage route="host-companies"><FixtureTable fixture={'host-companies' satisfies ResourceKey} add="Add Host Company" /></ListPage>;
