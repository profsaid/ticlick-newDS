import type { Meta, StoryObj } from '@storybook/react';
import { RULE_TYPES, RuleCard } from './RuleCard';

const meta = {
  title: 'Molecules/RuleCard',
  component: RuleCard,
  decorators: [(S) => <div style={{ width: 640 }}><S /></div>],
  args: { name: 'Agreement', type: 'True/False', selected: true, required: true, opts: ['Signed', 'Sent'], pick: 0 },
  argTypes: {
    type: { control: 'select', options: [...RULE_TYPES.map((t) => t[0]), 'Payment'] }, kind: { control: 'select', options: ['rule', 'reminder'] }, visibility: { control: 'inline-radio', options: ['Public', 'Internal'] },
    onSelect: { action: 'select' }, onTypeClick: { action: 'type' }, onCondClick: { action: 'cond' }, onDelete: { action: 'delete' }, onDuplicate: { action: 'duplicate' }, onPick: { action: 'pick' }, onAddOpt: { action: 'add option' }, onDelOpt: { action: 'remove option' },
    onVisibilityClick: { action: 'visibility' }, onAddReminder: { action: 'add reminder' }, onQuestionClick: { action: 'question' }, onAnswerClick: { action: 'answer' }, onDocumentClick: { action: 'document' }, onToggleNote: { action: 'note' },
  },
} satisfies Meta<typeof RuleCard>;
export default meta;
type Story = StoryObj<typeof meta>;

/** True/False rule open: options, the picked one achieves the rule. */
export const TrueFalse: Story = {};
/** The closed card: name with *, type. */
export const Closed: Story = { args: { selected: false } };
/** Closed, with "Not linked yet", Internal and two reminders. */
export const ClosedFlags: Story = { args: { selected: false, type: 'Document type', unlinked: true, visibility: 'Internal', reminders: [{ ch: 'WhatsApp', days: '2', tpl: 'documents_missing' }, { ch: 'Email', days: '0', tpl: 'payment_due' }] } };
/** Date, Meeting, Application submission and Flight info only show their line. */
export const DateRule: Story = { args: { name: 'Birth date', type: 'Date' } };
/** Program question not linked yet: the hint explains where to add questions. */
export const ProgramQuestionUnlinked: Story = { args: { name: 'Lifeguard', type: 'Program question', hasQuestions: true } };
/** Program question linked to a choice question: the required answer is picked. */
export const ProgramQuestionLinked: Story = { args: { name: 'Lifeguard', type: 'Program question', question: 'Can you swim?', questionChoice: true, answer: 'Yes' } };
/** Document type linked to a document. */
export const DocumentType: Story = { args: { name: 'Passport', type: 'Document type', document: 'Passport' } };
/** Open with a note, reminders and Internal. */
export const WithNoteAndReminders: Story = { args: { noteOpen: true, note: 'Sign it in the office', visibility: 'Internal', reminders: [{ ch: 'WhatsApp', days: '2', tpl: 'documents_missing' }] } };
/** Payment rule (Study Abroad only): condition and amount. */
export const Payment: Story = { args: { name: 'First installment', type: 'Payment', cond: '=', amount: '300' } };
/** Reminder (built from the rule card; not designed in Figma). */
export const Reminder: Story = { args: { kind: 'reminder', name: 'Send passport copy', msg: 'Please upload a copy of your passport.' } };
