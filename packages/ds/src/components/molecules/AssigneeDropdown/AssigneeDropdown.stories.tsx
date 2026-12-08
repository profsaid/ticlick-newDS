import type { Meta, StoryObj } from '@storybook/react';
import { AssigneeDropdown } from './AssigneeDropdown';

const meta = {
  title: 'Molecules/AssigneeDropdown',
  component: AssigneeDropdown,
  args: { value: 'Aya Alaa' },
  argTypes: {
    value: { control: 'text' },
    options: { control: 'object' },
    open: { control: 'boolean' },
    inline: { control: 'boolean' },
    onChange: { control: false },
    onOpenChange: { control: false },
  },
  // a field of the side profile: label on the left, the dropdown on the right
  decorators: [(S) => <div style={{ width: 220 }}><S /></div>],
} satisfies Meta<typeof AssigneeDropdown>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Assigned: avatar and name. */
export const Assigned: Story = {};
/** Nobody assigned: "Unassigned" in grey. */
export const Unassigned: Story = { args: { value: null } };
/** Open: search, "Unassigned" row first, the current person ticked, avatar rows. */
export const MenuOpen: Story = { args: { defaultOpen: true, inline: true } };
/** Open with nobody assigned: the "Unassigned" row is ticked. */
export const MenuOpenUnassigned: Story = { args: { value: null, defaultOpen: true, inline: true } };
