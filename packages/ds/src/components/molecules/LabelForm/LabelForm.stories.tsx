import type { Meta, StoryObj } from '@storybook/react';
import { LabelCreateRow, LabelForm } from './LabelForm';

const meta = {
  title: 'Molecules/LabelForm',
  component: LabelForm,
  args: { name: 'Priority' },
  argTypes: {
    name: { control: 'text' },
    color: { control: 'text' },
    existing: { control: 'text' },
    onCreate: { action: 'create' },
    onCancel: { action: 'cancel' },
    onSelectExisting: { action: 'selectExisting' },
    findExisting: { control: false },
  },
  // the form sits inside the 300 px editor box
  decorators: [(S) => <div className="fc-ed" style={{ position: 'relative', width: 300 }}><S /></div>],
} satisfies Meta<typeof LabelForm>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Name and the 14 most picked colours; the preview pill follows. */
export const Default: Story = {};
/** Opened from "+ New label": empty name, Create disabled. */
export const EmptyName: Story = { args: { name: '' } };
/** A different colour chosen (ring on the swatch). */
export const Colour: Story = { args: { name: 'VIP', color: `#${'14B8A6'}` } };
/** The name is taken: Create shows "This label already exists. Select “…”" (here already shown). */
export const AlreadyExists: Story = { args: { name: 'vip', existing: 'VIP' } };
/** The "Create label “x”" row of the labels list. */
export const CreateRow: Story = {
  render: () => <div style={{ width: 286 }}><LabelCreateRow name="Priority" /></div>,
  decorators: [],
};
