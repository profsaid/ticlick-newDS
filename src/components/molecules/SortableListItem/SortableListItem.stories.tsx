import type { Meta, StoryObj } from '@storybook/react';
import { SortableListItem } from './SortableListItem';

const meta = {
  title: 'Molecules/SortableListItem',
  component: SortableListItem,
  decorators: [(S) => <div style={{ width: 360 }}><S /></div>],
  args: { label: 'Application', kind: 'stage', index: 0, deleteLabel: 'Delete stage' },
  argTypes: { selected: { control: 'boolean' }, dragging: { control: 'boolean' }, badge: { control: 'text' }, stageTag: { control: 'text' }, onSelect: { action: 'select' }, onDelete: { action: 'delete' } },
} satisfies Meta<typeof SortableListItem>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Stage list row. */
export const Default: Story = {};
/** The stage shown in the editor: orange border and ring. */
export const Selected: Story = { args: { selected: true } };
/** While dragging the row is faded. */
export const Dragging: Story = { args: { dragging: true } };
/** Section row with the Core tag (double-click renames). */
export const WithCoreTag: Story = { args: { label: 'Personal Information', kind: 'sec', renamable: true, deleteLabel: 'Delete section', badge: 'Core' } };
/** Section row with the stage it appears at. */
export const WithStageTag: Story = { args: { label: 'Visa', kind: 'sec', renamable: true, deleteLabel: 'Delete section', stageTag: 'Visa interview' } };
