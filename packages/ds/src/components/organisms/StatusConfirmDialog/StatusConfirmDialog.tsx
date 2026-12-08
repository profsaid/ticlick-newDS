import { useEffect, useRef, useState } from 'react';
import { Modal } from '@/components/molecules/Modal';
import { StatusAnimIcon, exitText, playStatusSound, reducedMotion } from '@/components/molecules/ParticipantStatusTag/shared';
import type { ExitRecord, StatusIconKind, StatusSound } from '@/components/molecules/ParticipantStatusTag/shared';

/** complete = Mark as complete · back = Move back to active · delete = Delete this program record (red, no icon). */
export type StatusConfirmKind = 'complete' | 'back' | 'delete';

export interface StatusConfirmDialogProps {
  kind: StatusConfirmKind;
  /** Participant name (bold in the text). */
  name: string;
  /** Program name (bold in the text). Default "this program". */
  program?: string;
  /** `back`: the stage the participant returns to (shown as "(stage)"; "—" when empty). */
  stage?: string;
  /** `back`: the status being undone, for the "Now: …" line. */
  status?: 'Completed' | 'Exited';
  /** `back`: the exit record ("Now: Exited · Withdrawn · Stopped responding"). */
  exit?: ExitRecord | null;
  /** `back`: adds " · Archived" to the "Now:" line. */
  archived?: boolean;
  /** Called after the confirm animation + sound (`delete`: at once). */
  onConfirm?: () => void;
  /** Cancel, close (x), Esc and backdrop. */
  onCancel?: () => void;
  open?: boolean;
  /** Play the soft "open" tick when the dialog appears (prototype does). Default `true`. */
  sound?: boolean;
  /** Draw the icon's final frame, no stroke animation (stories / compares). */
  still?: boolean;
  /** Backdrop as a block in the page (stories / docs). */
  inline?: boolean;
  inlineHeight?: number;
}

const META: Record<Exclude<StatusConfirmKind, 'delete'>, { icon: StatusIconKind; tone: string; title: string; confirm: string; snd: StatusSound }> = {
  complete: { icon: 'g', tone: 'is-g', title: 'Mark as complete?', confirm: 'Mark as complete', snd: 'complete' },
  back: { icon: 'p', tone: 'is-p', title: 'Move back to active?', confirm: 'Move back to active', snd: 'back' },
};

/**
 * Prototype `pstDo('complete' | 'back' | 'del')` + `pstConfirmThen`. Complete and Back show the animated icon (`pst-mi`, centred) with a soft tick on open;
 * on confirm both buttons lock, the icon pops with a ring (`done`) and plays its sound, then `onConfirm` runs after 560 ms (60 ms with reduced motion). Delete is a plain red confirm.
 */
export function StatusConfirmDialog({
  kind, name, program, stage, status = 'Completed', exit, archived, onConfirm, onCancel, open = true, sound = true, still, inline, inlineHeight,
}: StatusConfirmDialogProps) {
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const timer = useRef<number>();
  useEffect(() => { if (open && sound && kind !== 'delete') playStatusSound('open'); }, [open, sound, kind]);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => { if (open) { setBusy(false); setDone(false); } }, [open, kind]);
  const pg = program || 'this program';
  const B = (t: string) => <b className="font-medium text-grey-1000">{t}</b>;

  if (kind === 'delete') {
    return (
      <Modal
        title="Delete this program record?"
        open={open}
        inline={inline}
        inlineHeight={inlineHeight}
        onClose={onCancel}
        actions={[{ label: 'Cancel', onClick: onCancel }, { label: 'Delete', variant: 'danger', onClick: onConfirm }]}
      >
        <p>{B(name)}’s record in {pg} is removed for good. Other programs are not affected.</p>
      </Modal>
    );
  }
  const m = META[kind];
  const confirm = () => {
    if (busy) return;
    setBusy(true);
    setDone(true);
    playStatusSound(m.snd);
    timer.current = window.setTimeout(() => onConfirm?.(), reducedMotion() ? 60 : 560);
  };
  const was = status === 'Exited' ? `Exited · ${exitText(exit)}` : 'Completed';
  return (
    <Modal
      title={m.title}
      open={open}
      inline={inline}
      inlineHeight={inlineHeight}
      onClose={onCancel}
      actions={[{ label: 'Cancel', onClick: onCancel, disabled: busy }, { label: m.confirm, variant: 'primary', onClick: confirm, disabled: busy }]}
    >
      <div className={`pst-mi ${m.tone}${done ? ' done' : ''}`} aria-hidden="true"><StatusAnimIcon kind={m.icon} size={28} still={still} /></div>
      {kind === 'complete' ? (
        <p>{B(name)} finished {B(pg)}. The record moves to the Completed tab. You can archive it later.</p>
      ) : (
        <>
          <p>{B(name)} goes back to {B('Active')} in {pg}, in the same stage ({stage || '—'}).</p>
          <p className="mt-3 rounded-xl bg-grey-50 border border-primary-200 px-3 py-2 text-grey-700">Now: {was}{archived ? ' · Archived' : ''}</p>
        </>
      )}
    </Modal>
  );
}
