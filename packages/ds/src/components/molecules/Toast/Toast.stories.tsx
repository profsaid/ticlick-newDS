import type { Meta, StoryObj } from '@storybook/react';
import { Toast } from './Toast';

const meta = {
  title: 'Molecules/Toast',
  component: Toast,
  args: { message: 'Link copied', inline: true, open: true },
  argTypes: {
    message: { control: 'text' },
    open: { control: 'boolean' },
    inline: { control: 'boolean', description: 'Stories draw it in the flow; the prototype positions it fixed, bottom-centre.' },
    autoClose: { control: 'boolean' },
    onUndo: { control: false },
    onClose: { control: false },
  },
} satisfies Meta<typeof Toast>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Simple action (copy, saved): no Undo. */
export const Plain: Story = {};
/** An action that can be undone (a cell change). */
export const WithUndo: Story = { args: { message: 'Status changed to Contacted', onUndo: () => undefined } };
/** What follows a press on Undo (`toast('Undone')`). */
export const Undone: Story = { args: { message: 'Undone' } };
/** Fixed, bottom-centre, exactly as the prototype positions it (8 px above the page bottom + 84 px). */
export const Positioned: Story = { args: { inline: false, message: 'Saved' }, parameters: { layout: 'fullscreen' } };
