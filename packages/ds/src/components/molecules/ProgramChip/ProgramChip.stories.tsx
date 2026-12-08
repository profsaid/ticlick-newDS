import type { Meta, StoryObj } from '@storybook/react';
import { ProgramChip } from './ProgramChip';

const meta = {
  title: 'Molecules/Program Chip',
  component: ProgramChip,
  args: { label: 'All programs', variant: 'default', open: false },
  argTypes: { variant: { control: 'inline-radio', options: ['default', 'compact', 'toolbar'] }, count: { control: 'number' }, icon: { control: 'text' } },
} satisfies Meta<typeof ProgramChip>;
export default meta;
type Story = StoryObj<typeof meta>;

/** `chip()` closed. */
export const Closed: Story = {};
/** Menu open (`aria-expanded="true"`; the prototype has no extra style for it). */
export const Open: Story = { args: { open: true } };
export const WithCount: Story = { args: { label: 'Work & Travel USA', count: 128 } };
/** Status-bar version from `pageHead`. */
export const Compact: Story = { args: { variant: 'compact', label: 'Work & Travel USA', count: 128 } };
/** `tbChip` used by `crumbHead`. */
export const Toolbar: Story = { args: { variant: 'toolbar', label: 'All programs', count: 24 } };
/** Other filter chips use the same markup with another icon (Stage filter). */
export const StageFilter: Story = { args: { label: 'Stage: All', icon: 'v:layers', iconSize: 18 } };
