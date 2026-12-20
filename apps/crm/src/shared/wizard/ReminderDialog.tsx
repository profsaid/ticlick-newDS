import { useState } from 'react';
import { Modal } from '@/components/molecules/Modal';
import type { RuleReminder } from '@/components/molecules/RuleCard';

/** The message templates a reminder can send (prototype `RT_LIST`): `[name, body]`. */
export const REMINDER_TEMPLATES: ReadonlyArray<readonly [string, string]> = [
  ['interview_confirm', 'Hi {name}, this confirms your interview with {agency} today at {time}. The meeting link is below.'],
  ['payment_due', 'Hi {name}, your {program} installment of {amount} is due on {date}. Reply if you need help.'],
  ['documents_missing', 'Hi {name}, we still need your {document} to continue your application.'],
  ['visa_appointment', 'Hi {name}, your visa appointment is on {date} at {time}. Bring your passport and DS-2019.'],
  ['welcome_lead', 'Hi {name}, thanks for your interest in {program}! A team member will contact you soon.'],
  ['travel_reminder', 'Hi {name}, your flight to {city} leaves on {date}. Safe travels!'],
];
/** What "Add reminder" starts with: WhatsApp, 2 days after the stage starts, `documents_missing`. */
export const NEW_REMINDER: RuleReminder = { ch: 'WhatsApp', days: '2', tpl: REMINDER_TEMPLATES[2][0] };

/**
 * Add / edit a reminder of a rule (prototype `ruleRem`). [OUT OF SCOPE – suggestion] fields in the prototype too: channel, timing, template —
 * the live reminder form was not provided.
 */
export function ReminderDialog({ ruleName, value, edit, onSave, onClose }: { ruleName: string; value: RuleReminder; edit: boolean; onSave: (r: RuleReminder) => void; onClose: () => void }) {
  const [r, setR] = useState(value);
  const body = REMINDER_TEMPLATES.find((t) => t[0] === r.tpl)?.[1] ?? '';
  return (
    <Modal
      title={edit ? 'Edit reminder' : 'Add reminder'}
      wide
      onClose={onClose}
      actions={[
        { label: 'Cancel', onClick: onClose },
        { label: edit ? 'Save' : 'Add reminder', variant: 'primary', onClick: () => onSave({ ch: r.ch, days: String(Math.max(0, parseInt(r.days, 10) || 0)), tpl: r.tpl }) },
      ]}
    >
      <div className="flex flex-col gap-4">
        <div className="text-sm text-grey-600">Sent to the student while "{ruleName || 'this rule'}" is not met.</div>
        <label className="text-sm font-medium text-grey-1000">Channel
          <select id="rr-ch" className="inp mt-1.5" value={r.ch} onChange={(e) => setR({ ...r, ch: e.target.value })}>{['WhatsApp', 'Email', 'SMS'].map((x) => <option key={x}>{x}</option>)}</select>
        </label>
        <label className="text-sm font-medium text-grey-1000">Days after the stage starts
          <input id="rr-d" type="number" min="0" className="inp mt-1.5" value={r.days} onChange={(e) => setR({ ...r, days: e.target.value })} />
        </label>
        <label className="text-sm font-medium text-grey-1000">Message template
          <select id="rr-t" className="inp mt-1.5" value={r.tpl} onChange={(e) => setR({ ...r, tpl: e.target.value })}>{REMINDER_TEMPLATES.map((x) => <option key={x[0]}>{x[0]}</option>)}</select>
        </label>
        <div id="rr-p" className="rounded-xl bg-primary-50 px-4 py-3 text-sm text-grey-800">{body}</div>
      </div>
    </Modal>
  );
}
