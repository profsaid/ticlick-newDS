import type { Meta, StoryObj } from '@storybook/react';
import { Icon, iconNames } from './Icon';

const meta = {
  title: 'Atoms/Icon',
  component: Icon,
  args: { name: 'v:add', size: 20 },
  argTypes: {
    name: { control: 'select', options: iconNames },
    size: { control: { type: 'number', min: 12, max: 48, step: 2 } },
    color: { control: 'color' },
  },
} satisfies Meta<typeof Icon>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Sizes: Story = {
  render: (a) => (
    <div className="flex items-end gap-4 text-grey-800">
      {[12, 16, 20, 24, 28].map((s) => <Icon key={s} {...a} size={s} />)}
    </div>
  ),
};
export const Primary: Story = { args: { color: 'var(--c-primary-1000)' } };
export const Rotated: Story = { args: { name: 'v:chevD' }, name: 'Alias with rotation (chevD)' };
export const TiclickLinear: Story = { args: { name: 'tc:dashboard' } };
export const TiclickBold: Story = { args: { name: 'tcb:dashboard' } };
export const Labelled: Story = { args: { name: 'v:add', label: 'Add' } };
