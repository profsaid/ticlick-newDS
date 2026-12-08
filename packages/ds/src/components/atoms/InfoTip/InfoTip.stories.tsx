import type { Meta, StoryObj } from '@storybook/react';
import { InfoTip } from './InfoTip';

const meta = {
  title: 'Atoms/Info Tip',
  component: InfoTip,
  args: { text: 'Ready-made questions linked to the student profile. Students answer them once.' },
  argTypes: { text: { control: 'text' } },
  decorators: [(S) => <div className="p-16 flex"><S /></div>],
} satisfies Meta<typeof InfoTip>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const BesideLabel: Story = {
  render: (a) => <span className="inline-flex items-center gap-1.5 text-sm font-medium text-grey-1000">Fixed Questions<InfoTip {...a} /></span>,
  name: 'Beside a label',
};
