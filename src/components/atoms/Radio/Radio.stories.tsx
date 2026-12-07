import type { Meta, StoryObj } from '@storybook/react';
import { Radio } from './Radio';

const meta = {
  title: 'Atoms/Radio',
  component: Radio,
  args: { variant: 'native', checked: false, name: 'demo' },
  argTypes: { variant: { control: 'select', options: ['native', 'filled', 'pick'] }, checked: { control: 'boolean' }, disabled: { control: 'boolean' } },
} satisfies Meta<typeof Radio>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Off: Story = {};
export const On: Story = { args: { checked: true } };
export const Disabled: Story = { args: { disabled: true } };
export const AccountOff: Story = { args: { variant: 'filled' }, name: 'Account switcher · off', decorators: [(S) => <div className="inline-flex"><S /></div>] };
export const AccountOn: Story = { args: { variant: 'filled', checked: true }, name: 'Account switcher · on', decorators: [(S) => <div className="inline-flex"><S /></div>] };
export const PickOff: Story = { args: { variant: 'pick', 'aria-label': 'Select option' }, name: 'Answer pick · off' };
export const PickOn: Story = { args: { variant: 'pick', checked: true, 'aria-label': 'Select option' }, name: 'Answer pick · on' };
