import type { Meta, StoryObj } from '@storybook/react';
import { StatusToast } from './StatusToast';

const meta = {
  title: 'Molecules/StatusToast',
  component: StatusToast,
  args: { kind: 'complete', message: 'Marked as complete', sub: 'Omar Khaled · Travel in Turkey', inline: true, open: true, still: true, ms: 600000, onUndo: () => undefined },
  argTypes: {
    kind: { control: 'select', options: ['complete', 'exit', 'back', 'arch', 'unarch', 'del'] },
    message: { control: 'text' },
    sub: { control: 'text' },
    undoLabel: { control: 'text' },
    ms: { control: { type: 'number', min: 1000, step: 1000 }, description: 'Timer-bar duration. Stories use a long one so the bar sits at full width.' },
    open: { control: 'boolean' },
    inline: { control: 'boolean' },
    still: { control: 'boolean' },
    onUndo: { control: false },
    onClose: { control: false },
  },
} satisfies Meta<typeof StatusToast>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Green tile, tick draws; green timer bar. */
export const Complete: Story = {};
/** Red tile, exit arrow; red bar. */
export const Exit: Story = { args: { kind: 'exit', message: 'Marked as exit', sub: 'Omar Khaled · Withdrawn · Stopped responding' } };
/** Purple tile, turn arrow; default purple bar. */
export const BackToActive: Story = { args: { kind: 'back', message: 'Moved back to active', sub: 'Omar Khaled · Travel in Turkey' } };
/** Grey tile, archive box; grey bar. Archive and delete toasts are silent. */
export const Archive: Story = { args: { kind: 'arch', message: 'Archived', sub: 'Omar Khaled is in the Archived tab now.' } };
export const Unarchive: Story = { args: { kind: 'unarch', message: 'Unarchived', sub: 'Omar Khaled is back in the Exited tab' } };
/** Red tile (danger), trash; red bar. */
export const Delete: Story = { args: { kind: 'del', message: 'Record deleted', sub: 'Omar Khaled · Travel in Turkey' } };
/** Same toast without the Undo button. */
export const NoUndo: Story = { args: { onUndo: undefined } };
/** The stroke animation of the icon (draws in once). Reload the story to replay it. */
export const AnimatedIcon: Story = { args: { still: false, ms: 6000 } };
