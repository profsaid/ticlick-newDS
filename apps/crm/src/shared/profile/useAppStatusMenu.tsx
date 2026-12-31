import { useState } from 'react';
import { DropdownMenu } from '@/components/molecules/DropdownMenu';
import { APPLICATION_STATUS_ITEMS, applicationStatusLabel, applicationStatusOfLabel, applicationStatusTip, type ApplicationStatus } from '@/components/molecules/ApplicationStatusCell';
import { editPax, restorePax, usePaxEdits } from '@crm/shared/status/paxEdits';
import { undoToast } from '@crm/shared/toast/toast';

/** The application status of the side panel's Application card (prototype `appSt`): the status menu, saved in the shared edits store (the table's Application cell reads the same value), toast with Undo. */
export function useAppStatusMenu(program: string, id: string, base?: ApplicationStatus, name = '', partner?: string) {
  const edit = usePaxEdits(program)[id];
  const e = edit?.appStatus as ApplicationStatus | undefined;
  const cur = e ?? base;
  const [el, setEl] = useState<HTMLElement | null>(null);
  const ui = el && cur ? (
    <DropdownMenu anchor={el} open items={APPLICATION_STATUS_ITEMS} className="app-st" search={false} current={applicationStatusLabel(cur)} field="application status" onClose={() => setEl(null)}
      onPick={(label) => { setEl(null); const v = applicationStatusOfLabel(label); if (v === cur) return; const prev = editPax(program, id, { appStatus: v, appAt: 'Just now' }); undoToast(`${name}: application ${v.toLowerCase()}`, () => restorePax(program, id, prev)); }} />
  ) : null;
  const tip = cur ? applicationStatusTip(cur, { id, partner: edit?.partner ?? partner, at: edit?.appAt }) : undefined;
  return { status: cur, tip, onAppStatus: (x: HTMLElement) => setEl((o) => (o ? null : x)), ui };
}
