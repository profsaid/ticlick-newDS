/** The Tracker's own bulk actions (prototype `saBulkUI`, `saArch`): "Mark university informed" and Archive / Unarchive of exited applications with no refund status. */
import { toast, undoToast } from '@crm/shared/toast/toast';
import { addSaRecord, ledgerOf, refundState } from '@crm/shared/ledger/store';
import { uiApplies, today, type SaRec, type TrackerFile } from './model';
import { change } from './store';

const many = (program: string, list: SaRec[], patch: (r: SaRec) => void) => {
  const undos = list.map((r) => change(program, r.id, patch));
  return () => undos.reverse().forEach((u) => u());
};

export function markInformed(program: string, list: SaRec[]) {
  const ok = list.filter((r) => uiApplies(r) && !r.uniInf), skip = list.length - ok.length;
  if (!ok.length) { toast('None of the selected students is waiting for the university to be informed'); return false; }
  const undo = many(program, ok, (r) => { r.uniInf = today(); });
  undoToast(`University informed for ${ok.length} ${ok.length > 1 ? 'students' : 'student'}${skip ? ` · ${skip} skipped (already informed or no decision yet)` : ''}`, undo);
  return true;
}

/* no refund status: not the student's last application, or a ledger with nothing decided */
function noRefund(file: TrackerFile, r: SaRec) {
  if (file.rows.some((x) => x.name === r.name && x.pst === 'Active')) return true;
  addSaRecord({ id: r.id, stuId: r.studentId ?? '', name: r.name, school: r.school, program: r.program, assigned: r.assigned, pst: r.pst, lastActive: true });
  return !ledgerOf(r.id) || !refundState(r.id);
}
export const canArchive = (file: TrackerFile, r: SaRec) => r.pst === 'Exited' && (!!r.arch || noRefund(file, r));

export function archive(program: string, file: TrackerFile, list: SaRec[], un: boolean) {
  const ok = list.filter((r) => r.pst === 'Exited' && (un ? r.arch : !r.arch && noRefund(file, r))), skip = list.length - ok.length;
  if (!ok.length) { toast(un ? 'Nothing to unarchive' : 'Only applications with no refund status can be archived'); return false; }
  const undo = many(program, ok, (r) => { r.arch = un ? 0 : 1; });
  const who = ok.length > 1 ? `${ok.length} applications` : `${ok[0]!.name} · ${ok[0]!.school}`;
  undoToast(`${who} ${un ? 'unarchived' : 'archived · hidden from this list (Filter › Archived to see it)'}${skip ? ` · ${skip} skipped (refund status)` : ''}`, undo);
  return true;
}
