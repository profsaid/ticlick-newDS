import type { Meta, StoryObj } from '@storybook/react';
import { StatusConfirmDialog } from './StatusConfirmDialog';

const meta = {
  title: 'Organisms/StatusConfirmDialog',
  component: StatusConfirmDialog,
  args: { kind: 'complete', name: 'Omar Khaled', program: 'Travel in Turkey', stage: 'Profile', inline: true, open: true, sound: false, still: true, inlineHeight: 420 },
  argTypes: {
    kind: { control: 'select', options: ['complete', 'back', 'delete'] },
    name: { control: 'text' },
    program: { control: 'text' },
    stage: { control: 'text' },
    status: { control: 'select', options: ['Completed', 'Exited'] },
    exit: { control: 'object' },
    archived: { control: 'boolean' },
    open: { control: 'boolean' },
    sound: { control: 'boolean' },
    still: { control: 'boolean' },
    inline: { control: 'boolean' },
    inlineHeight: { control: { type: 'number', min: 240, max: 900 } },
    onConfirm: { control: false },
    onCancel: { control: false },
  },
} satisfies Meta<typeof StatusConfirmDialog>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Mark as complete: green icon, primary button. (Stories show the icon's final frame; see Animated.) */
export const MarkAsComplete: Story = {};
/** Move back to active from Completed: purple icon, "Now: Completed". */
export const MoveBackFromCompleted: Story = { args: { kind: 'back', status: 'Completed' } };
/** Move back to active from Exited: "Now: Exited · reason". */
export const MoveBackFromExited: Story = { args: { kind: 'back', status: 'Exited', exit: { reason: 'withdrawn', sub: 'Stopped responding' } } };
export const MoveBackFromArchivedExit: Story = { args: { kind: 'back', status: 'Exited', archived: true, exit: { reason: 'other', other: 'Moved to another agency' } } };
/** Delete this program record: red button, no icon, no animation. */
export const DeleteRecord: Story = { args: { kind: 'delete' } };
/** The real thing: the icon draws in with a soft tick; Confirm locks the buttons, the icon pops with a ring and plays its tones, then `onConfirm` runs after 560 ms. Reduced motion: no animation, 60 ms. */
export const Animated: Story = { args: { still: false, sound: true, onConfirm: () => undefined } };
