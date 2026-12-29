import { useState, type ReactNode } from 'react';
import { Modal } from '@/components/molecules/Modal';
import { SaveTemplateForm } from '@/components/organisms/ProgramTemplates';
import { bigToast, toast } from '@crm/shared/toast/toast';
import { addTemplate, isEmptySnapshot, snapshotWizard, templateNameError } from './templates';
import type { WizState } from './wizardStore';

/** "Save as template" and "Edit template" (prototype `ask`): the name is required and must not repeat one of your own templates. */
export function TemplateNameDialog({ title, ok, name, about = '', id, onDone, onClose }: {
  title: string; ok: string; name: string; about?: string; id?: string; onDone: (name: string, about: string) => void; onClose: () => void;
}) {
  const [v, setV] = useState(name);
  const [ab, setAb] = useState(about);
  const [err, setErr] = useState('');
  const submit = () => {
    const e = templateNameError(v, id);
    if (e) { setErr(e); document.getElementById('pt-n')?.focus(); return; }
    onClose();
    onDone(v.trim(), ab.trim());
  };
  return (
    <Modal title={title} wide actions={[{ label: 'Cancel', onClick: onClose }, { label: ok, variant: 'primary', onClick: submit }]} onClose={onClose} autoFocus={false}>
      <SaveTemplateForm name={v} about={ab} error={err} onName={(x) => { setV(x); setErr(''); }} onAbout={setAb} onEnter={submit} />
    </Modal>
  );
}
/** Save a program as your own template: `open(wizardState, programName)` checks it has something to copy, asks for the name, then confirms with a big toast. */
export function useSaveTemplate() {
  const [ask, setAsk] = useState<{ w: WizState; from: string } | null>(null);
  const open = (w: WizState, from: string) => {
    if (isEmptySnapshot(snapshotWizard(w))) { toast('Add a stage, a question or a document first'); return; }
    setAsk({ w, from });
  };
  const node: ReactNode = ask ? (
    <TemplateNameDialog
      key={ask.from}
      title="Save as template" ok="Save template" name={ask.from}
      onClose={() => setAsk(null)}
      onDone={(v, ab) => {
        const { undo } = addTemplate(v, ab, snapshotWizard(ask.w), ask.from);
        setTimeout(() => bigToast(`"${v}" saved as a template`, undo, { sub: 'Find it when you add a new program.' }));
      }}
    />
  ) : null;
  return { open, node };
}
