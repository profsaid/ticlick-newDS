import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { StagePipeline, type StagePipelineProps } from './StagePipeline';

const S5 = ['New', 'Contacted', 'Qualified', 'Proposal', 'Won'];
const S6 = ['Application', 'Documents', 'Interview', 'Visa', 'Travel', 'Arrived'];
const S10 = ['Lead', 'Contacted', 'Qualified', 'Applied', 'Offer', 'Accepted', 'Visa', 'Travel', 'Arrived', 'Completed'];

const meta = {
  title: 'Molecules/Stage Pipeline',
  component: StagePipeline,
  decorators: [(Story) => <div style={{ width: 800 }}><Story /></div>],
  args: { stages: S6, current: 2, variant: 'profile', 'aria-label': 'Stage' },
  argTypes: { current: { control: { type: 'number', min: -1, max: 10 } }, variant: { control: 'inline-radio', options: ['profile', 'basic'] } },
} satisfies Meta<typeof StagePipeline>;
export default meta;
type Story = StoryObj<typeof meta>;

function Live(args: StagePipelineProps) {
  const [i, setI] = useState(args.current);
  return <StagePipeline {...args} current={i} onSelect={setI} />;
}

/** Six stages, third is current (profile header). */
export const SixSteps: Story = { render: (a) => <Live {...a} /> };
export const FiveSteps: Story = { args: { stages: S5, current: 1 }, render: (a) => <Live {...a} /> };
export const TenSteps: Story = { args: { stages: S10, current: 5 }, render: (a) => <Live {...a} /> };
/** All todo (nothing started). */
export const AllTodo: Story = { args: { current: -1 } };
/** Last stage current, all earlier done. */
export const LastStage: Story = { args: { current: 5 } };
/** Bare `.pipe` (no `pipe-f`). */
export const Basic: Story = { args: { variant: 'basic' } };
