import type { Meta, StoryObj } from '@storybook/react';
import { KeyFact } from './KeyFact';

const meta = {
  title: 'Study Abroad/KeyFact',
  component: KeyFact,
  args: { icon: 'linear/buildings', label: 'Founded', value: 1868 },
  decorators: [(S) => <div style={{ width: 366 }}><S /></div>],
} satisfies Meta<typeof KeyFact>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const LongValue: Story = { name: 'Long value', args: { icon: 'linear/map', label: 'Campuses', value: 'Munich, Garching, Freising, Heilbronn, Straubing' } };
export const Money: Story = { args: { icon: 'linear/moneys', label: 'AVG Tuition Postgraduate Fee', value: 'From € 8,000 / year · non-EU' } };
