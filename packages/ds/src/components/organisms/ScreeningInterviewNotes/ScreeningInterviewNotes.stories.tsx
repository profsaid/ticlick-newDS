import type { Meta, StoryObj } from '@storybook/react';
import { ScreeningInterviewNotes } from './ScreeningInterviewNotes';
import type { InterviewNoteItem } from './ScreeningInterviewNotes';

const NOTES: InterviewNoteItem[] = [
  { by: 'Mohamed Saeed', text: 'Good English, confident. Recommend for the next stage.', at: 'Just now' },
  { by: 'Aya Alaa', text: 'Asked about the visa interview dates.', at: '26 Nov 2026' },
  { by: 'Gateway Exchange', text: 'We met the student; ready for the next step.', at: '24 Nov 2026', role: 'partner' },
  { by: 'Saad Mohamed', text: 'Called, no answer. Will try again tomorrow.', at: '22 Nov 2026' },
];

const meta = {
  title: 'Organisms/ScreeningInterviewNotes',
  component: ScreeningInterviewNotes,
  decorators: [(S) => <div style={{ width: 360 }}><S /></div>],
  args: { name: 'Omar Khaled', notes: NOTES, inlineToast: true },
  argTypes: {
    name: { control: 'text' },
    notes: { control: 'object' },
    me: { control: 'text' },
    showAll: { control: 'boolean' },
    menuIndex: { control: 'number' },
    editIndex: { control: 'number' },
    confirmIndex: { control: 'number' },
    draft: { control: 'text' },
    toast: { control: 'text' },
    undo: { control: 'boolean' },
    inlineToast: { control: 'boolean' },
    onSave: { control: false },
    onEdit: { control: false },
    onDelete: { control: false },
    onUndo: { control: false },
    onExpand: { control: false },
    onClose: { control: false },
  },
} satisfies Meta<typeof ScreeningInterviewNotes>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Four notes: the newest three and "Show all (4)". */
export const List: Story = {};
/** Every note shown. */
export const ShowAll: Story = { args: { showAll: true } };
/** No notes yet. */
export const Empty: Story = { args: { notes: [] } };
/** ⋮ on one of your own notes: Edit and Delete. */
export const MenuOwnNote: Story = { args: { menuIndex: 0 } };
/** ⋮ on someone else's note: Delete only. The partner's note has no menu. */
export const MenuOtherNote: Story = { args: { menuIndex: 1 } };
/** "Delete this note?" with the undo promise. */
export const ConfirmDelete: Story = { args: { confirmIndex: 1 } };
/** Editing your own note in place: Cancel / Save. */
export const Editing: Story = { args: { editIndex: 0 } };
/** After a delete: the toast with Undo. */
export const DeleteUndo: Story = { args: { notes: NOTES.slice(0, 3), toast: 'Note deleted', undo: true } };
/** After an edit: the toast with Undo. */
export const EditUndo: Story = { args: { toast: 'Note updated', undo: true } };
/** A note was just saved. */
export const Saved: Story = { args: { toast: 'Note saved' } };
