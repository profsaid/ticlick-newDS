import type { Meta, StoryObj } from '@storybook/react';
import { NumberStepper } from './NumberStepper';

const meta = {
  title: 'Atoms/Number Stepper',
  component: NumberStepper,
  args: { defaultValue: 5 },
  argTypes: { min: { control: 'number' }, max: { control: 'number' } },
  decorators: [(S) => <div className="inline-flex"><S /></div>],
} satisfies Meta<typeof NumberStepper>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const AtMin: Story = { args: { defaultValue: 0, min: 0, max: 10 }, name: 'At min (clamps at 0)' };
export const AtMax: Story = { args: { defaultValue: 10, min: 0, max: 10 }, name: 'At max (clamps at 10)' };
