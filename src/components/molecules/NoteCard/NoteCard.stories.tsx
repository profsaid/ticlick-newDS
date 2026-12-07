import type { Meta, StoryObj } from '@storybook/react';
import { NoteCard } from './NoteCard';

const meta = {
  title: 'Molecules/NoteCard',
  component: NoteCard,
  decorators: [(S) => <div style={{ width: 640 }}><S /></div>],
  args: { author: 'Mohamed Saeed', text: 'Called the student, wants a visa call next week.', at: '22 Nov', role: 'admin' },
  argTypes: { role: { control: 'inline-radio', options: ['admin', 'partner'] }, variant: { control: 'inline-radio', options: ['card', 'row'] }, onMenu: { action: 'menu' }, onMarkDone: { action: 'markDone' } },
} satisfies Meta<typeof NoteCard>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Admin note: Admin badge and ⋮ menu. */
export const AdminNote: Story = {};
/** Partner note: Partner badge, read only (no menu). */
export const PartnerNote: Story = { args: { author: 'Travel Gates', role: 'partner', text: 'Student confirmed the documents with our office.' } };
/** Edited note. */
export const Edited: Story = { args: { edited: true } };
/** With an upcoming follow-up and "Mark done". */
export const WithFollowUp: Story = { args: { followUp: { date: '2026-11-26', channel: 'WhatsApp', state: 'Upcoming' } } };
/** Overdue follow-up. */
export const WithOverdueFollowUp: Story = { args: { followUp: { date: '2026-11-20', channel: 'Call', state: 'Overdue' } } };
/** Follow-up resolved. */
export const FollowUpDone: Story = { args: { followUp: { date: '2026-11-20', state: 'Completed', done: true } } };
/** Notes popover row: admin. */
export const PopoverRow: Story = { args: { variant: 'row', at: '22 Nov' }, decorators: [(S) => <div style={{ width: 328 }}><S /></div>] };
/** Notes popover row: partner, read only, with a follow-up chip. */
export const PopoverRowPartner: Story = { args: { variant: 'row', role: 'partner', author: 'Travel Gates', text: 'We met the student; ready for the next step.', followUp: { date: '2026-11-26', channel: 'Email', state: 'Upcoming' } }, decorators: [(S) => <div style={{ width: 328 }}><S /></div>] };
