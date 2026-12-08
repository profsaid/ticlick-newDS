import { useState } from 'react';
import { Checkbox } from '@/components/atoms/Checkbox';
import { Icon } from '@/components/atoms/Icon';
import { Modal } from '@/components/molecules/Modal';
import { UaNote } from '@/components/organisms/AddPaymentDrawer';

/** A placement that can be assigned (prototype `PL_LIST[]`). */
export interface PlacementOption {
  id: string;
  /** Position, e.g. "Lifeguard". */
  pos: string;
  /** Host company. */
  host: string;
  city: string;
}

export interface AssignPlacementsDialogProps {
  /** Placements to choose from. */
  placements: PlacementOption[];
  /** Name of the participant when one is selected; leave empty for several. */
  participant?: string;
  /** Participants that can receive placements (several): "3 participants". */
  count?: number;
  /** Selected participants skipped because they are waiting approval or already approved. */
  skipped?: number;
  /** Ids ticked at the start. */
  selected?: string[];
  /** Search text at the start. */
  query?: string;
  /** Assign pressed with at least one placement ticked. */
  onAssign?: (ids: string[]) => void;
  /** Cancel, close (x), Esc, backdrop. */
  onClose?: () => void;
  open?: boolean;
  inline?: boolean;
  inlineHeight?: number;
}

/** Prototype `plAssignDlg(ids)` / `assignPlacements` — "Assign placements": choose the placements the selected participants can pick from; notice for skipped rows, search, tick list, button counts the ticked ones (disabled until one is ticked). Focus starts on Cancel. */
export function AssignPlacementsDialog({ placements, participant, count = 1, skipped = 0, selected = [], query = '', onAssign, onClose, open, inline, inlineHeight }: AssignPlacementsDialogProps) {
  const [sel, setSel] = useState<string[]>(selected);
  const [q, setQ] = useState(query);
  const who = participant ?? `${count} participant${count === 1 ? '' : 's'}`;
  const s = q.trim().toLowerCase();
  const list = placements.filter((p) => !s || `${p.pos} ${p.host} ${p.city}`.toLowerCase().includes(s));
  const toggle = (id: string) => setSel((x) => (x.includes(id) ? x.filter((i) => i !== id) : [...x, id]));
  return (
    <Modal
      title="Assign placements"
      wide
      focusIndex={0}
      open={open}
      inline={inline}
      inlineHeight={inlineHeight}
      onClose={onClose}
      className="[&_.btn-p:disabled]:opacity-50"
      actions={[
        { label: 'Cancel', onClick: onClose },
        { label: sel.length ? `Assign ${sel.length} placement${sel.length > 1 ? 's' : ''}` : 'Assign placements', variant: 'primary', disabled: !sel.length, onClick: () => onAssign?.(sel) },
      ]}
    >
      <div className="flex flex-col gap-3">
        <div className="text-sm text-grey-700">Choose the placements {who} can pick from. They then choose their 3 preferred ones.</div>
        {skipped ? <UaNote>{skipped} selected participant{skipped > 1 ? 's are' : ' is'} skipped — already waiting approval or approved.</UaNote> : null}
        <div className="flex items-center gap-2 h-10 rounded-xl border border-primary-200 bg-app-input px-3 focus-within:border-primary-1000">
          <Icon name="v:search" size={16} color="var(--c-grey-800)" />
          <input className="flex-1 min-w-0 bg-transparent border-0 p-0 text-sm focus:ring-0 outline-none" placeholder="Search placements…" aria-label="Search placements" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto">
          {list.length ? list.map((p) => (
            <label key={p.id} className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border ${sel.includes(p.id) ? 'border-primary-1000 bg-primary-50' : 'border-primary-200 hover:bg-primary-50'} cursor-pointer`}>
              <Checkbox checked={sel.includes(p.id)} onChange={() => toggle(p.id)} />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-grey-1000 truncate">{p.pos}</span>
                <span className="block text-xs text-grey-600 truncate">{p.host} · {p.city}</span>
              </span>
            </label>
          )) : <div className="py-6 text-center text-sm text-grey-500">No placements match</div>}
        </div>
      </div>
    </Modal>
  );
}
