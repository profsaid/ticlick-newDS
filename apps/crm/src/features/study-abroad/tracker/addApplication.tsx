/** The Tracker's "Add application" dialog (prototype `uaAdd`): student, institution, program, intake, deadline and channel. */
import { useState } from 'react';
import { clsx } from 'clsx';
import { Modal } from '@/components/molecules/Modal';
import { UaField, UaGrid, UaInput, UaOptions } from '@/components/organisms/AddPaymentDrawer/UaForm';
import { playSfx } from '@crm/shared/sfx/sfx';
import { toast } from '@crm/shared/toast/toast';
import { addRec } from './store';

export function AddApplication({ program, onClose, onAdded }: { program: string; onClose: () => void; onAdded: () => void }) {
  const [v, setV] = useState({ student: '', school: '', major: '', intake: 'Sep 2027', deadline: '', channel: 'Direct' });
  const [tried, setTried] = useState(false);
  const set = (k: keyof typeof v) => (x: string) => setV((o) => ({ ...o, [k]: x }));
  const field = (k: 'student' | 'school' | 'major' | 'deadline', label: string, msg: string, props: { type?: string; placeholder?: string }) => (
    <UaField label={label}>
      <UaInput {...props} value={v[k]} className={clsx(tried && !v[k] && '!border-red-500')} onChange={(e) => set(k)(e.target.value)} />
      {tried && !v[k] ? <span className="ua-err text-xs font-normal text-red-600">{msg}</span> : null}
    </UaField>
  );
  const add = () => {
    if (!v.student || !v.school || !v.major || !v.deadline) { setTried(true); playSfx('error'); return; }
    addRec(program, { name: v.student, school: v.school, major: v.major, intake: v.intake, ch: v.channel, appDl: v.deadline });
    onAdded();
    toast('Application added');
    onClose();
  };
  return (
    <Modal title="Add application" wide onClose={onClose} actions={[{ label: 'Cancel', variant: 'white', onClick: onClose }, { label: 'Add application', variant: 'primary', onClick: add }]}>
      <div className="flex flex-col gap-4">
        {field('student', 'Student *', 'Pick a student', { placeholder: 'Search students' })}
        <UaGrid>
          {field('school', 'Institution *', 'Enter the institution', { placeholder: 'Enter institution' })}
          {field('major', 'Program *', 'Enter the program', { placeholder: 'Enter program' })}
        </UaGrid>
        <UaGrid>
          <UaField label="Intake"><UaOptions values={['Sep 2027', 'Jan 2028']} value={v.intake} onPick={set('intake')} /></UaField>
          {field('deadline', 'Application deadline *', 'Enter the school deadline', { type: 'date' })}
        </UaGrid>
        <UaField label="Channel"><UaOptions values={['Direct', 'ApplyBoard', 'Edvoy']} value={v.channel} onPick={set('channel')} /></UaField>
      </div>
    </Modal>
  );
}
