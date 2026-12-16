import { useState } from 'react';
import { DropdownMenu } from '@/components/molecules/DropdownMenu';
import { APPLICATION_STATUS_ITEMS, type ApplicationStatus } from '@/components/molecules/ApplicationStatusCell';
import { editPax, restorePax, usePaxEdits } from '@crm/shared/status/paxEdits';
import { toast } from '@crm/shared/toast/toast';

/** The application status of the side panel's Application card (prototype `appSt`): the status menu, saved in the shared edits store (the table's Application cell reads the same value), toast with Undo. */
export function useAppStatusMenu(program: string, id: string, base?: ApplicationStatus) {
  const e = usePaxEdits(program)[id]?.appStatus as ApplicationStatus | undefined;
  const cur = e ?? base;
  const [el, setEl] = useState<HTMLElement | null>(null);
  const ui = el && cur ? (
    <DropdownMenu anchor={el} open items={APPLICATION_STATUS_ITEMS} className="app-st" current={cur} field="application status" onClose={() => setEl(null)}
      onPick={(v) => { setEl(null); if (v === cur) return; const prev = editPax(program, id, { appStatus: v }); toast('Application status updated', () => restorePax(program, id, prev)); }} />
  ) : null;
  return { status: cur, onAppStatus: (x: HTMLElement) => setEl((o) => (o ? null : x)), ui };
}
