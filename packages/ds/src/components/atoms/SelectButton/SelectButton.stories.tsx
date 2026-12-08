import type { Meta, StoryObj } from '@storybook/react';
import { SelectButton } from './SelectButton';

const meta = {
  title: 'Atoms/Select Button',
  component: SelectButton,
  args: { placeholder: 'Select program type' },
  argTypes: { open: { control: 'boolean' }, error: { control: 'boolean' }, disabled: { control: 'boolean' } },
  decorators: [(S) => <div className="w-[360px]"><S /></div>],
} satisfies Meta<typeof SelectButton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Placeholder: Story = {};
export const Value: Story = { args: { value: 'Work and Travel' } };
export const Open: Story = { args: { value: 'Work and Travel', open: true } };
export const Error: Story = { args: { error: true } };
export const Disabled: Story = { args: { disabled: true } };
