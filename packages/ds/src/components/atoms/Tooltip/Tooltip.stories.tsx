import type { Meta, StoryObj } from '@storybook/react';
import { Icon } from '@/components/atoms/Icon';
import { Tooltip } from './Tooltip';

const meta = {
  title: 'Atoms/Tooltip',
  component: Tooltip,
  args: { content: 'Edit', delay: 350, children: <button type="button" className="iconbtn" aria-label="Edit"><Icon name="v:edit" size={20} /></button> },
  argTypes: {
    content: { control: 'text' },
    delay: { control: 'number' },
    open: { control: 'boolean' },
    onlyWhenTruncated: { control: 'boolean' },
  },
  decorators: [(S) => <div className="p-16"><S /></div>],
} satisfies Meta<typeof Tooltip>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Icon-only button: the tooltip is the button's label. Hover or focus it. */
export const Action: Story = {
  args: { content: 'Edit' },
  render: (a) => (
    <Tooltip {...a}>
      <button type="button" aria-label={a.content} className="iconbtn"><Icon name="v:edit" size={20} /></button>
    </Tooltip>
  ),
};
/** A state icon / dot that has no text of its own (e.g. the follow-up dot). */
export const State: Story = {
  args: { content: 'Follow-up overdue since 3 Dec' },
  render: (a) => (
    <Tooltip {...a}>
      <span className="fu-dot bg-red-600" role="img" tabIndex={0} aria-label={a.content} />
    </Tooltip>
  ),
};
/** Truncated value: shows the full text, and only when it is cut. */
export const TruncatedValue: Story = {
  args: { content: 'Technische Universität Berlin · Computer Science', onlyWhenTruncated: true },
  render: (a) => (
    <Tooltip {...a}>
      <span className="truncate block w-40 text-sm text-grey-900">Technische Universität Berlin · Computer Science</span>
    </Tooltip>
  ),
  name: 'Truncated value',
};
export const OpenAbove: Story = {
  args: { content: 'Edit', open: true },
  render: (a) => (
    <Tooltip {...a}>
      <button type="button" aria-label="Edit" className="iconbtn"><Icon name="v:edit" size={20} /></button>
    </Tooltip>
  ),
  name: 'Open · above',
};
export const OpenBelow: Story = {
  args: { content: 'No room above, so it opens below', open: true },
  decorators: [(S) => <div className="-mt-12"><S /></div>],
  render: (a) => (
    <Tooltip {...a}>
      <button type="button" aria-label="Edit" className="iconbtn"><Icon name="v:edit" size={20} /></button>
    </Tooltip>
  ),
  name: 'Open · flipped below',
};
export const MultiLine: Story = {
  args: { content: 'Line one\nLine two', open: true },
  render: (a) => (
    <Tooltip {...a}>
      <button type="button" aria-label="Info" className="iconbtn"><Icon name="v:edit" size={20} /></button>
    </Tooltip>
  ),
  name: 'Open · multi-line',
};
