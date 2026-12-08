import type { Meta, StoryObj } from '@storybook/react';
import { ParticipantStatusMenu } from './ParticipantStatusMenu';

const meta = {
  title: 'Molecules/ParticipantStatusMenu',
  component: ParticipantStatusMenu,
  args: { status: 'Active', program: 'Travel in Turkey', open: true },
  argTypes: {
    status: { control: 'select', options: ['Active', 'Completed', 'Exited'] },
    program: { control: 'text' },
    archived: { control: 'boolean' },
    table: { control: 'boolean' },
    right: { control: 'boolean' },
    open: { control: 'boolean' },
    autoFocus: { control: 'boolean' },
    exit: { control: 'object' },
    done: { control: 'object' },
    withdrawalRequest: { control: 'object' },
    extra: { control: 'object' },
    anchor: { control: false },
    onSelect: { control: false },
    onClose: { control: false },
  },
  decorators: [(Story) => <div style={{ width: 320 }}><Story /></div>],
} satisfies Meta<typeof ParticipantStatusMenu>;
export default meta;
type Story = StoryObj<typeof meta>;

const EXIT = { reason: 'withdrawn', sub: 'Stopped responding', at: '12 Nov 2026', by: 'Saeed Gamal' } as const;
const DONE = { at: '20 Nov 2026', by: 'Ahmad Al-Mashaikh' };

/** Active: Mark as complete, Mark as exit, each with its helper text. */
export const Active: Story = {};
/** Active with a withdrawal request: the request card sits above the options. */
export const ActiveWithWithdrawalRequest: Story = { args: { withdrawalRequest: { at: '21 Nov 2026', why: 'I got a job offer and can’t travel this summer.' } } };
/** Completed: "Completed — date · by admin", then Move back to active. */
export const Completed: Story = { args: { status: 'Completed', done: DONE } };
/** Exited: "Exited · reason — date · by admin", then Move back to active. */
export const Exited: Story = { args: { status: 'Exited', exit: EXIT } };
export const ExitedOther: Story = { args: { status: 'Exited', exit: { reason: 'other', other: 'Moved to another agency', at: '12 Nov 2026', by: 'Saeed Gamal' } } };
export const ExitedArchived: Story = { args: { status: 'Exited', exit: EXIT, archived: true } };
/** Table row menu (no helper text): Active. */
export const TableActive: Story = { args: { table: true } };
/** Table row menu, Completed: Move back to active, Archive. */
export const TableCompleted: Story = { args: { table: true, status: 'Completed', done: DONE } };
/** Table row menu, Exited: Move back to active, Archive, Delete. */
export const TableExited: Story = { args: { table: true, status: 'Exited', exit: EXIT } };
/** Table row menu, archived Exited: Unarchive, Delete. */
export const TableExitedArchived: Story = { args: { table: true, status: 'Exited', exit: EXIT, archived: true } };
/** Table row menu, archived Completed: Unarchive. */
export const TableCompletedArchived: Story = { args: { table: true, status: 'Completed', done: DONE, archived: true } };
/** Profile menu: the status rows plus extra rows in a second block. */
export const WithExtraRows: Story = { args: { extra: [{ label: 'Edit participant', icon: 'v:edit' }, { label: 'Add label', icon: 'v:note' }] } };
