import type { Meta, StoryObj } from '@storybook/react';
import { NoteComposer } from './NoteComposer';

const meta = {
  title: 'Molecules/NoteComposer',
  component: NoteComposer,
  decorators: [(S) => <div style={{ width: 480 }}><S /></div>],
  args: { variant: 'form', minDate: '2026-11-25' },
  argTypes: { variant: { control: 'inline-radio', options: ['form', 'popover'] }, onSave: { action: 'save' }, onFollowUp: { action: 'followUp' }, onRemoveFollowUp: { action: 'removeFollowUp' } },
} satisfies Meta<typeof NoteComposer>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Add note dialog: editor, follow-up date and channel. */
export const Form: Story = {};
/** Notes popover: compact editor, "Save note", "+ Follow-up". */
export const Popover: Story = { args: { variant: 'popover' }, decorators: [(S) => <div style={{ width: 328 }}><S /></div>] };
/** Popover with a follow-up chosen: blue chip and "Save note + follow-up". */
export const PopoverWithFollowUp: Story = { args: { variant: 'popover', followUpLabel: 'Follow-up · Thu 26 Nov · Call' }, decorators: [(S) => <div style={{ width: 328 }}><S /></div>] };
