import type { Meta, StoryObj } from '@storybook/react';
import { Gauge } from './Gauge';
import { ChartLegend } from '@/components/molecules/BarList';
import { Card } from '@/components/molecules/Card';
import { Icon } from '@/components/atoms/Icon';

const meta = {
  title: 'Molecules/Gauge',
  component: Gauge,
  decorators: [(S) => <div style={{ width: 360 }}><S /></div>],
  args: { segments: [{ p: 50, color: 'var(--c-green-500)' }, { p: 20, color: 'var(--c-red-500)' }, { p: 30, color: 'var(--c-orange-300)' }] },
} satisfies Meta<typeof Gauge>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Leads Status: three segments, total and caption. */
export const LeadsStatus: Story = {};
/** Other colours (Leads Sources). */
export const LeadsSources: Story = { args: { segments: [{ p: 50, color: 'var(--c-primary-1000)' }, { p: 20, color: 'var(--c-blue-500)' }, { p: 30, color: 'var(--c-secondary-1000)' }] } };
/** Gauge, legend and card header together (dashboard `dcard`). */
export const WithLegendInCard: Story = {
  render: () => (
    <Card variant="dashboard" title="Leads Status" icon={<Icon name="v:flame" size={24} color="var(--c-primary-1000)" />}>
      <Gauge segments={[{ p: 50, color: 'var(--c-green-500)' }, { p: 20, color: 'var(--c-red-500)' }, { p: 30, color: 'var(--c-orange-300)' }]} />
      <ChartLegend rows={[
        { color: 'var(--c-green-500)', label: 'Qualified', value: '150 (50%)' },
        { color: 'var(--c-orange-300)', label: 'Contacted', value: '400 (30%)' },
        { color: 'var(--c-red-500)', label: 'Not Qualified', value: '250 (20%)' },
      ]} />
    </Card>
  ),
};
