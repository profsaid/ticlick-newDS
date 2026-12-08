import type { Meta, StoryObj } from '@storybook/react';
import { SchoolAgreement, type Agreement } from './SchoolAgreement';
import { SCHOOL } from '../_shared/saData';

const tum: Agreement = {
  type: 'Aggregator', aggregator: 'Levntura', status: 'Active', start: '2026-02-01', end: '2028-01-31', rem: '60 days before', comm: 'Percentage', rate: '15',
  calc: 'First-year tuition, after scholarship', term: 'On enrolment',
  docs: [{ name: 'TUM cooperation agreement 2026–2028.pdf', size: '1.2 MB', date: '2026-01-14' }, { name: 'Commission schedule 2026.pdf', size: '340 KB', date: '2026-01-14' }, { name: 'Marketing guidelines.pdf', size: '2.4 MB', date: '2026-02-03' }],
  contact: { name: 'Saeed Gamal', pos: 'International Office Manager', email: 'saeed@tum.de', phone: '00201234567890' },
  terms: 'Commission is paid once per student after enrolment is confirmed by the university.',
  notes: 'Meeting note: TUM prefers complete applications with APS certificate attached before submission.', updated: '2026-09-12',
};

const meta = {
  title: 'Study Abroad/SchoolAgreement',
  component: SchoolAgreement,
  args: { agreement: tum, school: SCHOOL.tum },
  decorators: [(S) => <div style={{ width: 1200 }}><S /></div>],
} satisfies Meta<typeof SchoolAgreement>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Active: Story = {};
export const ExpiredNoDocuments: Story = {
  name: 'Expired, no documents, no contact',
  args: { school: SCHOOL.asu, agreement: { ...tum, type: 'Direct Agreement', aggregator: '', status: 'Expired', start: '2024-09-01', end: '2026-08-31', docs: [], contact: { name: '', pos: '', email: '', phone: '' }, terms: '', notes: '', updated: '2026-08-20' } },
};
export const FixedCommission: Story = { name: 'Fixed amount commission', args: { agreement: { ...tum, type: 'Sub-agent', status: 'Pending signature', comm: 'Fixed Amount', rate: '1,500' } } };
export const NoAgreement: Story = { name: 'No agreement yet', args: { agreement: null } };
