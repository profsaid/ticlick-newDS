import type { Meta, StoryObj } from '@storybook/react';
import { NoteRoleBadge } from './NoteRoleBadge';

const meta = {
  title: 'Molecules/NoteRoleBadge',
  component: NoteRoleBadge,
  args: { role: 'admin' },
  argTypes: { role: { control: 'inline-radio', options: ['admin', 'partner'] } },
} satisfies Meta<typeof NoteRoleBadge>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Written by an admin. */
export const Admin: Story = {};
/** Written by the partner company: read only. */
export const Partner: Story = { args: { role: 'partner' } };
