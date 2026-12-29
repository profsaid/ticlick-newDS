import { toast } from '@crm/shared/toast/toast';
import { change, stageToast } from './store';
import type { SaRec } from './model';

/** The program of the sample popups (the wizard's preview): nothing is saved there. */
export const PREVIEW = 'Preview program';

/** One change of one record with its toast (Undo, "View in <stage>", who gets a message). */
export function apply(program: string, r: SaRec, patch: Partial<SaRec> | ((x: SaRec) => void), message: string, o: { flightDlg?: boolean } = {}) {
  if (program === PREVIEW) { toast('This is a preview. Nothing is saved.'); return; }
  const before = { ...r };
  const undo = change(program, r.id, patch);
  stageToast(program, message, undo, [before], o);
}

/** The same change on several records: one toast, one Undo. */
export function applyAll(program: string, list: SaRec[], patch: (x: SaRec) => void, message: string) {
  const before = list.map((r) => ({ ...r }));
  const undos = list.map((r) => change(program, r.id, patch));
  stageToast(program, message, () => [...undos].reverse().forEach((u) => u()), before);
}
