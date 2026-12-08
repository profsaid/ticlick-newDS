import type { Meta, StoryObj } from '@storybook/react';
import { ColumnRow } from './ColumnRow';

const meta = {
  title: 'Molecules/ColumnRow',
  component: ColumnRow,
  decorators: [(S) => <div style={{ width: 376 }}><S /></div>],
  args: { label: 'Phone', visible: true },
  argTypes: { visible: { control: 'boolean' }, pinned: { control: 'boolean' }, custom: { control: 'boolean' }, renaming: { control: 'boolean' }, dragging: { control: 'boolean' }, dropEdge: { control: 'select', options: [undefined, 'above', 'below'] }, reorderDisabled: { control: 'boolean' }, onVisible: { action: 'visible' }, onPin: { action: 'pin' }, onRename: { action: 'rename' }, onReset: { action: 'reset' } },
} satisfies Meta<typeof ColumnRow>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Shown column. */
export const Visible: Story = {};
/** Hidden column: grey text, checkbox off. */
export const Hidden: Story = { args: { visible: false } };
/** Pinned to the left. */
export const Pinned: Story = { args: { pinned: true } };
/** Renamed on this view: "Original: …" and the reset button. */
export const Renamed: Story = { args: { label: 'Mobile', original: 'Phone' } };
/** Name being edited. */
export const Renaming: Story = { args: { renaming: true } };
/** Custom column: tag, edit and delete. */
export const Custom: Story = { args: { label: 'Visa interview date', custom: true } };
/** Being dragged. */
export const Dragging: Story = { args: { dragging: true } };
/** Another column is dragged over: drop line above. */
export const DropAbove: Story = { args: { dropEdge: 'above' } };
/** Search box has text: reordering is off. */
export const ReorderDisabled: Story = { args: { reorderDisabled: true } };
