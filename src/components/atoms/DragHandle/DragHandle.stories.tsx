import type { Meta, StoryObj } from '@storybook/react';
import { DragHandle } from './DragHandle';

const meta = {
  title: 'Atoms/Drag Handle',
  component: DragHandle,
  args: { name: 'Status' },
  argTypes: { name: { control: 'text' } },
} satisfies Meta<typeof DragHandle>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
/** The prototype shows the grabbing cursor only while pressed (`:active`); hold the mouse down on the handle. */
export const Dragging: Story = { name: 'Dragging (press and hold)' };
export const Dragged: Story = {
  render: (a) => <DragHandle {...a} className="!cursor-grabbing text-primary-1000" />,
  name: 'Dragging · look',
};
