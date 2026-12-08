import type { Meta, StoryObj } from '@storybook/react';
import { ProfileHeaderDropdown, ProfileHeaderDot } from './ProfileHeaderDropdown';

const meta = {
  title: 'Molecules/Profile Header Dropdown',
  component: ProfileHeaderDropdown,
  args: { value: 'Facebook', variant: 'pdd', open: false },
  argTypes: { variant: { control: 'inline-radio', options: ['pdd', 'dd'] }, open: { control: 'boolean' } },
} satisfies Meta<typeof ProfileHeaderDropdown>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Lead source (`pDD`). */
export const LeadSource: Story = {};
export const Level: Story = { args: { value: 'Intermediate' } };
export const Program: Story = { args: { value: 'Work & Travel USA' } };
/** Menu open (`aria-expanded="true"`). The menu is DropdownMenu. */
export const Open: Story = { args: { open: true } };
/** Older lead header variant (`dd`, chevron). */
export const ChevronVariant: Story = { args: { variant: 'dd' } };
/** Sub line of the lead header: source • level. */
export const SubLine: Story = {
  render: () => (
    <div className="flex items-center gap-0.5 leading-[21px]">
      <ProfileHeaderDropdown value="Facebook" />
      <ProfileHeaderDot />
      <ProfileHeaderDropdown value="Intermediate" />
    </div>
  ),
};
