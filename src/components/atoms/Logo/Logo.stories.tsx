import type { Meta, StoryObj } from '@storybook/react';
import { Logo } from './Logo';

const meta = {
  title: 'Atoms/Logo',
  component: Logo,
  args: { variant: 'wordmark' },
  argTypes: { variant: { control: 'select', options: ['wordmark', 'mark'] } },
  decorators: [(Story) => <div className="bg-sidemenu-bg p-4 inline-flex"><Story /></div>],
} satisfies Meta<typeof Logo>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Wordmark: Story = {};
export const Mark: Story = { args: { variant: 'mark' } };
