import type { Meta, StoryObj } from '@storybook/react';
import { NotesPopover } from './NotesPopover';
import type { NotesPopoverNote } from './NotesPopover';

/** Notes of the prototype's sample lead (Adam Fathy), plus two older ones. */
const NOTES: NotesPopoverNote[] = [
  { by: 'Mohamed Saeed', text: 'Asked about the visa interview dates — follow up on Thursday.', at: '3 Dec 2026', followUp: { date: '2026-12-04', channel: 'WhatsApp', state: 'Upcoming' } },
  { by: 'Saad Mohamed', text: 'Called, no answer. Will try again tomorrow.', at: '1 Dec 2026' },
  { by: 'Gateway Exchange', text: 'We met the student; ready for the next step.', at: '24 Nov 2026', role: 'partner' },
  { by: 'Aya Alaa', text: 'Sent the program brochure.', at: '22 Nov 2026', edited: true },
];

const meta = {
  title: 'Organisms/NotesPopover',
  component: NotesPopover,
  decorators: [(S) => <div style={{ width: 360 }}><S /></div>],
  args: { name: 'Adam Fathy', notes: NOTES, inlineToast: true },
  argTypes: {
    name: { control: 'text' }, kind: { control: 'select', options: ['notes', 'meeting', 'interview'] }, notes: { control: 'object' }, me: { control: 'text' },
    showAll: { control: 'boolean' }, menuIndex: { control: 'number' }, editIndex: { control: 'number' }, confirmIndex: { control: 'number' },
    followUp: { control: 'object' }, pickerOpen: { control: 'boolean' }, draft: { control: 'text' }, toast: { control: 'text' }, undo: { control: 'boolean' }, big: { control: 'boolean' }, inlineToast: { control: 'boolean' },
    onSave: { control: false }, onEdit: { control: false }, onDelete: { control: false }, onUndo: { control: false }, onExpand: { control: false }, onClose: { control: false },
  },
} satisfies Meta<typeof NotesPopover>;
export default meta;
type Story = StoryObj<typeof meta>;

/** The editor, Save note, "+ Follow-up" and the newest 3 notes with "Show all (4)". */
export const List: Story = {};
/** No notes yet. */
export const Empty: Story = { args: { notes: [] } };
/** A follow-up is chosen: the blue chip replaces "+ Follow-up" and the button reads "Save note + follow-up". */
export const FollowUpChosen: Story = { args: { followUp: { date: '2026-12-10', channel: 'Call' } } };
/** The follow-up picker: Today / Tomorrow / Next week, a date, and the channel. */
export const FollowUpPicker: Story = { args: { pickerOpen: true } };
/** Every note shown. */
export const ShowAll: Story = { args: { showAll: true } };
/** Your own note's ⋮ menu: Edit and Delete. */
export const NoteMenu: Story = { args: { menuIndex: 0 } };
/** "Delete this note?" for a note that scheduled a follow-up. */
export const DeleteWithFollowUp: Story = { args: { confirmIndex: 0 } };
/** "Delete this note?" for a plain note. */
export const DeletePlain: Story = { args: { confirmIndex: 1 } };
/** Inline edit of your own note. */
export const Editing: Story = { args: { editIndex: 0 } };
/** The Undo toast after a delete. */
export const DeletedToast: Story = { args: { toast: 'Note deleted', undo: true } };
/** Meeting notes: same pop-up, different title. */
export const MeetingNotes: Story = { args: { kind: 'meeting' } };
/** Interview notes: no follow-up. */
export const InterviewNotes: Story = { args: { kind: 'interview' } };
/** The prototype's lead Adam Fathy: two notes (the first with a follow-up chip). */
export const TwoNotes: Story = { args: { notes: NOTES.slice(0, 2) } };
