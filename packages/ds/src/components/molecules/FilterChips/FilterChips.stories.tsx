import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { FilterChips, FilterChip, type FilterChipData } from './FilterChips';

const meta = {
  title: 'Molecules/Filter Chips',
  component: FilterChips,
  decorators: [(Story) => <div style={{ width: 720 }}><Story /></div>],
  args: { filters: [] },
} satisfies Meta<typeof FilterChips>;
export default meta;
type Story = StoryObj<typeof meta>;

function Live({ initial }: { initial: FilterChipData[] }) {
  const [f, setF] = useState(initial);
  return <FilterChips filters={f} onRemove={(id) => setF(f.filter((x) => x.id !== id))} onClearAll={() => setF([])} />;
}

/** Filters set in the Filter panel. */
export const PanelFilters: Story = {
  render: () => <Live initial={[{ id: 'status', label: 'Status', values: ['Approved'] }, { id: 'source', label: 'Source', values: ['Facebook', 'Instagram'] }]} />,
};
/** A filter set from a column header looks the same (6 Dec). */
export const ColumnFilter: Story = {
  render: () => <Live initial={[{ id: 'country', label: 'Country', values: ['Egypt'] }, { id: 'notes', label: 'Updated · notes', values: ['None'] }]} />,
};
/** More than two values: first two then `+n`. */
export const ManyValues: Story = {
  render: () => <Live initial={[{ id: 'country', label: 'Country', values: ['Egypt', 'Saudi Arabia', 'Jordan', 'Kuwait'] }]} />,
};
/** A single tag. */
export const SingleChip: Story = { render: () => <FilterChip label="Status" values={['Approved']} /> };
/** No filters: renders nothing. */
export const Empty: Story = { render: () => <Live initial={[]} /> };
