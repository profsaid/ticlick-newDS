import type { Meta, StoryObj } from '@storybook/react';
import { Kbd } from './Kbd';

const meta = {
  title: 'Atoms/Kbd',
  component: Kbd,
  args: { variant: 'hint', children: '/' },
  argTypes: { variant: { control: 'select', options: ['hint', 'side', 'plain'] } },
} satisfies Meta<typeof Kbd>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const SideMenu: Story = { args: { variant: 'side', children: '⌘K' }, decorators: [(S) => <div className="bg-sidemenu-bg p-3 inline-flex"><S /></div>] };
export const Plain: Story = { args: { variant: 'plain', children: '⌘ Enter' } };
