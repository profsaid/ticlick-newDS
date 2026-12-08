/** Reasons offered when an application is rejected (prototype `SA_REJ`). */
export const APPLICATION_REJECT_REASONS = ['Documents incomplete', 'Does not meet requirements', 'English below requirement', 'Duplicate application', 'Other'];

/** Quick reasons of the document reject panel (prototype `QUICK`). */
export const DOCUMENT_REJECT_REASONS = ['Blurry or unreadable', 'Expired', 'Wrong document', 'Incomplete', 'Name does not match', 'Needs translation'];

/** The lines of the reason text box, trimmed, empty lines dropped. */
export const reasonLines = (text: string): string[] => String(text || '').split(/\r?\n/).map((x) => x.trim()).filter(Boolean);

/** Press on a reason chip: adds the reason as its own line at the end, or removes that line when it is already there. Every other line (typed by the admin) is kept as typed. */
export function toggleReason(text: string, reason: string): string {
  const lines = String(text || '').split(/\r?\n/).filter((l) => l.trim());
  const at = lines.findIndex((l) => l.trim() === reason);
  if (at >= 0) lines.splice(at, 1);
  else lines.push(reason);
  return lines.join('\n');
}
