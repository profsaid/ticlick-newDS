import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { NextFollowUpDialog } from './NextFollowUpDialog';
import type { NextFollowUpDialogProps } from './NextFollowUpDialog';

function Controlled(args: NextFollowUpDialogProps) {
  const [v, setV] = useState(args.value ?? '');
  return <NextFollowUpDialog {...args} value={v} onChange={setV} />;
}

const meta = {
  title: 'Organisms/NextFollowUpDialog',
  component: NextFollowUpDialog,
  args: { inline: true, inlineHeight: 300, open: true, value: '', hasDate: false, error: false },
  argTypes: {
    value: { control: 'text' }, hasDate: { control: 'boolean' }, error: { control: 'boolean' }, open: { control: 'boolean' },
    inline: { control: 'boolean' }, inlineHeight: { control: 'number' },
    onChange: { control: false }, onSave: { control: false }, onClear: { control: false }, onCancel: { control: false },
  },
  render: (args) => <Controlled {...args} />,
} satisfies Meta<typeof NextFollowUpDialog>;
export default meta;
type Story = StoryObj<typeof meta>;

/** "Set a date": no date yet — Cancel and Save. */
export const SetADate: Story = {};
/** A date is set (change it): Clear replaces Cancel. */
export const ChangeDate: Story = { args: { value: '2026-12-12', hasDate: true } };
/** Save pressed with the field empty: red border. */
export const ErrorNoDate: Story = { args: { error: true } };
