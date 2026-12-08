import type { Meta, StoryObj } from '@storybook/react';
import { ParticipantStatusTag } from './ParticipantStatusTag';

const meta = {
  title: 'Molecules/ParticipantStatusTag',
  component: ParticipantStatusTag,
  args: { status: 'Active', program: 'Travel in Turkey', open: false },
  argTypes: {
    status: { control: 'select', options: ['Active', 'Completed', 'Exited'] },
    program: { control: 'text' },
    archived: { control: 'boolean' },
    withdrawalRequested: { control: 'boolean' },
    open: { control: 'boolean' },
    exit: { control: 'object' },
    onClick: { control: false },
  },
} satisfies Meta<typeof ParticipantStatusTag>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Green. Tooltip "Status in <program>". */
export const Active: Story = {};
/** Blue. */
export const Completed: Story = { args: { status: 'Completed' } };
/** Red, with the reason label after the status; the tooltip has the full reason ("Withdrawn · Stopped responding"). */
export const Exited: Story = { args: { status: 'Exited', exit: { reason: 'withdrawn', sub: 'Stopped responding', at: '12 Nov 2026', by: 'Saeed Gamal' } } };
/** Other: the label says "Other", the tooltip has the typed reason. */
export const ExitedOther: Story = { args: { status: 'Exited', exit: { reason: 'other', other: 'Moved to another agency', at: '12 Nov 2026', by: 'Saeed Gamal' } } };
/** Archived Completed / Exited records get the archive-box mark after the status. */
export const CompletedArchived: Story = { args: { status: 'Completed', archived: true } };
export const ExitedArchived: Story = { args: { status: 'Exited', archived: true, exit: { reason: 'visa', at: '12 Nov 2026', by: 'Saeed Gamal' } } };
/** Amber dot: the student asked to withdraw in the Student Portal (Active only). */
export const WithdrawalRequested: Story = { args: { withdrawalRequested: true } };
/** The menu is open: purple halo, `aria-expanded`. */
export const MenuOpen: Story = { args: { open: true } };
/** In the profile drawer (`.pv-drawer`) the chevron takes no space until the tag is hovered, focused or open. Hover it. */
export const InProfileDrawer: Story = {
  render: (args) => (
    <div className="pv-drawer" style={{ position: 'static', width: 'auto', border: 0, boxShadow: 'none', background: 'transparent', animation: 'none', display: 'block' }}>
      <ParticipantStatusTag {...args} />
    </div>
  ),
};
