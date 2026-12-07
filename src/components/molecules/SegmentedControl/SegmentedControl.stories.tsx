import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { SegmentedControl, SegGlyph, type SegmentedControlProps } from './SegmentedControl';
import { Icon } from '@/components/atoms/Icon';

const meta = {
  title: 'Molecules/Segmented Control',
  component: SegmentedControl,
  args: { options: [], variant: 'seg2' },
  argTypes: { variant: { control: 'inline-radio', options: ['seg2', 'plan', 'layout'] }, value: { control: 'text' } },
} satisfies Meta<typeof SegmentedControl>;
export default meta;
type Story = StoryObj<typeof meta>;

function Live(args: SegmentedControlProps) {
  const [v, setV] = useState(args.value);
  return <SegmentedControl {...args} value={v} onChange={setV} />;
}
const W = (w: number) => [(Story: () => JSX.Element) => <div style={{ width: w }}><Story /></div>];

/** Upload dialog "Who can see it": `role="radio"` segments with a glyph. */
export const PrivacyChoice: Story = {
  decorators: W(360),
  args: {
    'aria-label': 'Privacy',
    value: 'Visible',
    options: [
      { value: 'Visible', label: 'Visible to students', icon: <SegGlyph kind="eye" color="var(--c-primary-1000)" /> },
      { value: 'Internal', label: 'Internal only', icon: <SegGlyph kind="lock" color="var(--c-grey-600)" /> },
    ],
  },
  render: (a) => <Live {...a} />,
};
/** Internal selected (glyph colours follow the selection). */
export const PrivacyInternal: Story = {
  decorators: W(360),
  args: {
    'aria-label': 'Privacy',
    value: 'Internal',
    options: [
      { value: 'Visible', label: 'Visible to students', icon: <SegGlyph kind="eye" color="var(--c-grey-600)" /> },
      { value: 'Internal', label: 'Internal only', icon: <SegGlyph kind="lock" color="var(--c-primary-1000)" /> },
    ],
  },
};
/** Add document dialog: Type. */
export const DocumentType: Story = {
  decorators: W(360),
  args: { 'aria-label': 'Document type', value: 'req', options: [{ value: 'req', label: 'Required from student' }, { value: 'prov', label: 'Provided to student' }] },
  render: (a) => <Live {...a} />,
};
/** `planSeg`: Payments, three segments. */
export const PaymentPlan: Story = {
  args: {
    variant: 'plan', 'aria-label': 'Payments', value: 'full',
    options: [{ value: 'full', label: 'Pay in full' }, { value: 'inst', label: 'Installments' }, { value: 'none', label: 'No payment' }],
  },
  render: (a) => <Live {...a} />,
};
/** Table / Kanban switch with icons. */
export const TableKanban: Story = {
  args: {
    variant: 'layout', 'aria-label': 'Layout', value: 'table',
    options: [
      { value: 'table', label: 'Table', icon: <Icon name="vx:row-vertical" size={16} /> },
      { value: 'kanban', label: 'Kanban', icon: <Icon name="tc:pipeline" size={16} /> },
    ],
  },
  render: (a) => <Live {...a} />,
};
export const Kanban: Story = { ...TableKanban, args: { ...TableKanban.args, value: 'kanban' } };
