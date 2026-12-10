import { useState, type ReactNode } from 'react';
import { Toast } from '@/components/molecules/Toast';
import { editPax, restorePax, usePaxEdits } from '@crm/shared/status/paxEdits';

/**
 * The side profile's Assigned to field (prototype `fcEdit` on `assigned`: `r.assigned = v`, toast with Undo). The change is kept in the shared edits store, so the Kanban card and the table row show it too.
 * `scope` is the program (or `sa` / `sa-sch` / `app`) the record's id belongs to.
 */
export function useAssign(scope: string, id: string, base: string | null): { assigned: string | null; onChange: (v: string | null) => void; toast: ReactNode } {
  const edits = usePaxEdits(scope);
  const [msg, setMsg] = useState<{ text: string; undo: () => void } | null>(null);
  const e = edits[id]?.assigned;
  const assigned = e !== undefined ? e || null : base;
  const onChange = (v: string | null) => {
    const prev = editPax(scope, id, { assigned: v ?? '' });
    setMsg({ text: v ? `Assigned to ${v}` : 'Unassigned', undo: () => restorePax(scope, id, prev) });
  };
  return { assigned, onChange, toast: msg ? <Toast message={msg.text} open autoClose onUndo={() => { msg.undo(); setMsg(null); }} onClose={() => setMsg(null)} /> : null };
}
