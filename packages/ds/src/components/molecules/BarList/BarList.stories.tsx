import type { Meta, StoryObj } from '@storybook/react';
import { BarList, ChartLegend } from './BarList';

const meta = {
  title: 'Molecules/BarList',
  component: BarList,
  decorators: [(S) => <div style={{ width: 400 }}><S /></div>],
  args: { max: 140 },
} satisfies Meta<typeof BarList>;
export default meta;
type Story = StoryObj<typeof meta>;

const flex = (c: React.ReactNode) => <div className="flex flex-col gap-3">{c}</div>;

/** Bars in several colours (English Level). */
export const ColouredRows: Story = {
  args: { rows: [
    { label: 'Upper Intermediate', value: 140, color: 'var(--c-primary-1000)' },
    { label: 'Intermediate', value: 101, color: 'var(--c-primary-700)' },
    { label: 'Advanced', value: 36, color: 'var(--c-primary-500)' },
    { label: 'Lower Intermediate', value: 25, color: 'var(--c-secondary-1000)' },
    { label: 'Beginner', value: 4, color: 'var(--c-secondary-500)' },
  ] },
  render: (a) => flex(<BarList {...a} />),
};
/** Default colour (Leads by Status); one row recoloured. */
export const DefaultTone: Story = {
  args: { max: 742, rows: [
    { label: 'No Answer', value: 742 }, { label: 'Qualified', value: 246 }, { label: 'Contacted', value: 231 },
    { label: 'Enrolled', value: 26, color: 'var(--c-green-500)' },
  ] },
  render: (a) => flex(<BarList {...a} />),
};
/** Legend under a gauge. */
export const Legend: Story = {
  args: { rows: [] },
  render: () => (
    <ChartLegend rows={[
      { color: 'var(--c-green-500)', label: 'Qualified', value: '150 (50%)' },
      { color: 'var(--c-orange-300)', label: 'Contacted', value: '400 (30%)' },
      { color: 'var(--c-red-500)', label: 'Not Qualified', value: '250 (20%)' },
    ]} />
  ),
};
