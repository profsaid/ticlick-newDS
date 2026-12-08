import type { Meta, StoryObj } from '@storybook/react';
import { AgencyCard } from './AgencyCard';
import { SCHOOL } from '../_shared/saData';

const meta = {
  title: 'Study Abroad/AgencyCard',
  component: AgencyCard,
  args: {
    school: SCHOOL.tum, visibility: 'CRM, App',
    agreement: { type: 'Aggregator', aggregator: 'Levntura', status: 'Active', comm: 'Percentage', rate: '15', calc: 'First-year tuition, after scholarship' },
  },
  decorators: [(S) => <div style={{ width: 400 }}><S /></div>],
} satisfies Meta<typeof AgencyCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const WithAgreement: Story = { name: 'With agreement' };
export const FixedAmount: Story = { name: 'Fixed amount commission', args: { agreement: { type: 'Direct Agreement', status: 'Pending signature', comm: 'Fixed Amount', rate: '1,500' } } };
export const NoCommission: Story = { name: 'No commission', args: { agreement: { type: 'Sub-agent', status: 'Active', comm: 'None', rate: '' } } };
export const NotInCatalog: Story = { name: 'Not in catalog', args: { visibility: undefined } };
export const NoAgreement: Story = { name: 'No agreement yet', args: { agreement: null } };
