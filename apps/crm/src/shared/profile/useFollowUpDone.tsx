import { useEffect, useState } from 'react';
import type { SideProfileNotesData } from '@/components/organisms/SideProfile/sections';
import { Toast } from '@/components/molecules/Toast';

/**
 * "Mark as done" on the Next follow-up strip of a side profile (prototype `pvFuDone`): the strip goes and its note shows Completed;
 * the toast's Undo puts both back. Local to the open record, like the prototype's note state.
 */
export function useFollowUpDone(id: string, n0: SideProfileNotesData) {
  const [done, setDone] = useState(false);
  const [toast, setToast] = useState(false);
  useEffect(() => { setDone(false); setToast(false); }, [id]);
  const notes: SideProfileNotesData = done && n0.next
    ? { ...n0, next: undefined, notes: n0.notes.map((n) => (n.fu && n.fu.date === n0.next!.date && n.fu.state !== 'Completed' ? { ...n, fu: { ...n.fu, state: 'Completed' as const } } : n)) }
    : { ...n0, onDone: n0.next ? () => { setDone(true); setToast(true); } : undefined };
  const ui = toast ? <Toast message="Follow-up marked as done" open autoClose onUndo={() => { setDone(false); setToast(false); }} onClose={() => setToast(false)} /> : null;
  return { notes, done, ui };
}
