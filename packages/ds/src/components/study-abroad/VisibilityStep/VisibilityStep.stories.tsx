import type { Meta, StoryObj } from '@storybook/react';
import { VisibilityStep, type VisibilityRow } from './VisibilityStep';
import { programsOf, SCHOOL } from '../_shared/saData';

const row = (id: string, visibility: string): VisibilityRow => ({ school: SCHOOL[id], programCount: programsOf(id).length, visibility });
const rows = [row('tum', 'CRM Only'), row('rwth', '+ Student App'), row('tub', '+ Website'), row('kit', 'CRM Only')];

const meta = {
  title: 'Study Abroad/VisibilityStep',
  component: VisibilityStep,
  args: { countries: [{ code: 'DE', selected: 4 }, { code: 'UK', selected: 2 }, { code: 'NL', selected: 1 }], current: 'DE', rows, headValue: 'Mixed' },
  decorators: [(S) => <div style={{ width: 1200 }}><S /></div>],
} satisfies Meta<typeof VisibilityStep>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const SomeSelected: Story = { name: 'Some schools selected', args: { checked: ['tum', 'rwth'], headValue: 'Mixed' } };
export const AllSelected: Story = { name: 'All selected, one level', args: { checked: ['tum', 'rwth', 'tub', 'kit'], rows: rows.map((r) => ({ ...r, visibility: '+ Website' })), headValue: '+ Website' } };
export const NoMatches: Story = { name: 'No matches', args: { rows: [], query: 'zzz' } };
