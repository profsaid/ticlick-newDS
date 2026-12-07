import type { Meta, StoryObj } from '@storybook/react';
import { TiaSearching } from './TiaSearching';

const meta = {
  title: 'Study Abroad/TiaSearching',
  component: TiaSearching,
  decorators: [(S) => <div style={{ width: 860 }}><S /></div>],
} satisfies Meta<typeof TiaSearching>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { height: 640 } };
export const ThreeRows: Story = { name: 'Three rows', args: { rows: 3 } };
