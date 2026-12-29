import { useContext, useEffect, useState, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { Modal, ModalPreviewContext, type ModalAction } from '@/components/molecules/Modal';
import { StatusAnimIcon, playStatusSound, reducedMotion, type StatusIconKind } from '@/components/molecules/ParticipantStatusTag';

const exitName = { r: 'exit', m: 'complete', p: 'back' } as const;

/** A stage dialog: with an animated icon on top (moves, exits), its main button plays it before closing. */
export function Shell({ title, icon, actions, block, onClose, children }: { title: string; icon?: 'm' | 'r' | 'p' | null; actions: ModalAction[]; block?: boolean; onClose: () => void; children: ReactNode }) {
  const pv = useContext(ModalPreviewContext);
  const [done, setDone] = useState(false);
  useEffect(() => { if (icon) playStatusSound(icon === 'r' ? 'exitOpen' : 'open'); }, [icon]);
  /* the main button: the last one. It keeps the side profile it was opened from: the prototype's animated icon closes the
     dialog itself, so it never counts as a save (`wrapActs`). */
  const wrapped = actions.map((a, i) => (icon && i === actions.length - 1 ? { ...a, saves: false, disabled: a.disabled || done, onClick: () => {
    const ok = a.onClick as (() => boolean | void) | undefined;
    if (ok?.() === false) return;
    setDone(true); playStatusSound(exitName[icon]);
    window.setTimeout(onClose, reducedMotion() ? 60 : 560);
  } } : { ...a, onClick: () => { if ((a.onClick as (() => boolean | void) | undefined)?.() !== false) onClose(); } }));
  return (
    <ModalPreviewContext.Provider value={pv && icon && !pv.noteFirst ? { ...pv, note: null } : pv}>
    <Modal title={title} wide block={block} actions={wrapped} onClose={onClose}>
      {icon ? <div className={clsx('pst-mi', `is-${icon}`, done && 'done')} aria-hidden="true"><StatusAnimIcon kind={icon as StatusIconKind} size={28} /></div> : null}
      {icon && !pv?.noteFirst && pv?.note ? <div className="mb-4">{pv.note}</div> : null}
      {children}
    </Modal>
    </ModalPreviewContext.Provider>
  );
}
