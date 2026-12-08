import type { Meta, StoryObj } from '@storybook/react';
import { CountryCard } from './CountryCard';

const meta = {
  title: 'Study Abroad/CountryCard',
  component: CountryCard,
  args: { code: 'DE', sub: '6 Schools', on: false },
  argTypes: { code: { control: 'select', options: ['DE', 'UK', 'NL', 'FR', 'IT', 'IE', 'ES', 'HU', 'MY', 'TR', 'AE', 'US'] } },
  decorators: [(S) => <div style={{ width: 360 }}><S /></div>],
} satisfies Meta<typeof CountryCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Selected: Story = { args: { on: true } };
export const LongName: Story = { name: 'Long country name', args: { code: 'AE', sub: '1 School' } };
