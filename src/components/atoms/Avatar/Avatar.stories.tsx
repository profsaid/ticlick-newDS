import type { Meta, StoryObj } from '@storybook/react';
import { Avatar, AssigneeAvatar, NameAvatar } from './Avatar';

const meta = {
  title: 'Atoms/Avatar',
  component: Avatar,
  args: { name: 'Saad Mohamed', size: 24 },
  argTypes: {
    name: { control: 'text' },
    size: { control: { type: 'number', min: 16, max: 64, step: 2 } },
    src: { control: 'text' },
  },
} satisfies Meta<typeof Avatar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Initials: Story = {};
export const Photo: Story = { args: { name: 'Ahmad Al-Mashaikh', size: 32 }, name: 'Photo (Ahmad Al-Mashaikh)' };
export const Sizes: Story = {
  render: (a) => (
    <div className="flex items-end gap-3">
      {[20, 22, 24, 32].map((s) => <Avatar key={s} {...a} size={s} />)}
    </div>
  ),
};
export const Tones: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      {['Saad Mohamed', 'Aya Alaa', 'Ehab Mutaweaa', 'Mohamed Saeed', 'Hady Ali'].map((n) => <Avatar key={n} name={n} size={32} />)}
    </div>
  ),
};
export const FixedName: Story = { render: () => <NameAvatar name="Aya Alaa" />, name: 'Name avatar (npAv)' };
export const Assignee: Story = { render: () => <AssigneeAvatar name="Ehab Mutaweaa" />, name: 'With name (asgAv)' };
export const AssigneeEmpty: Story = { render: () => <AssigneeAvatar name="—" />, name: 'With name · empty' };
