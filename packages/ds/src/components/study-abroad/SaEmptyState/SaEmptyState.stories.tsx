import type { Meta, StoryObj } from '@storybook/react';
import { Button } from '@/components/atoms/Button';
import { SaEmptyState } from './SaEmptyState';

const meta = { title: 'Study Abroad/SaEmptyState', component: SaEmptyState, parameters: { layout: 'fullscreen' } } satisfies Meta<typeof SaEmptyState>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Empty catalog: Program Finder has nothing to search. */
export const Default: Story = {
  args: { title: 'Your catalog is empty', text: 'Program Finder searches only the schools in your agency catalog. Add schools to start finding programs.' },
  render: (a) => <SaEmptyState {...a}><Button>Set up your catalog</Button><Button variant="text">Load sample catalog</Button></SaEmptyState>,
};
/** No result for the filters; sits under the results heading. */
export const Compact: Story = { args: { compact: true, icon: 'twotone/global-search', title: 'No programs match', text: 'Try fewer filters.' } };
