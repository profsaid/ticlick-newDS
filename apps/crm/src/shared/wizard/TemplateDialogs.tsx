import { useState, type ReactNode } from 'react';
import { Modal } from '@/components/molecules/Modal';
import { SaveTemplateForm } from '@/components/organisms/ProgramTemplates';
import { bigToast, toast } from '@crm/shared/toast/toast';
import { addTemplate, isEmptySnapshot, snapshotWizard, templateNameError } from './templates';
import type { WizState } from './wizardStore';

/** Exchange: what "Save as template" copies and what it leaves out (prototype `save`). */
export const SAVE_SUMMARY = {
  copied: ['Description, type and location', 'Payment plan and amounts', 'Stages and rules', 'Questions and documents'],
  notCopied: ['Program name and media', 'Start, end and due dates', 'Core questions', 'Participants'],
};

/** "Save as template" and "Rename template" (prototype `ask`): the name is required and must not repeat one of your own templates. */
export function TemplateNameDialog({ title, ok, name, id, summary, onDone, onClose }: {
  title: string; ok: string; name: string; id?: string; summary?: typeof SAVE_SUMMARY; onDone: (name: string) => void; onClose: () => void;
}) {
  const [v, setV] = useState(name);
  const [err, setErr] = useState('');
  const submit = () => {
    const e = templateNameError(v, id);
    if (e) { setErr(e); document.getElementById('pt-n')?.focus(); return; }
    onClose();
    onDone(v.trim());
  };
  return (
    <Modal title={title} wide actions={[{ label: 'Cancel', onClick: onClose }, { label: ok, variant: 'primary', onClick: submit }]} onClose={onClose} autoFocus={false}>
      <SaveTemplateForm name={v} error={err} summary={summary} onName={(x) => { setV(x); setErr(''); }} onEnter={submit} />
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
      title="Save as template" ok="Save template" name={ask.from} summary={SAVE_SUMMARY}
      onClose={() => setAsk(null)}
      onDone={(v) => {
        const { undo } = addTemplate(v, snapshotWizard(ask.w), ask.from);
        setTimeout(() => bigToast(`"${v}" saved as a template`, undo, { sub: 'Find it when you add a new program.' }));
      }}
    />
  ) : null;
  return { open, node };
}
