import type { Meta, StoryObj } from '@storybook/react';
import { AgreementDrawer, emptyAgreement } from './AgreementDrawer';

const school = { id: 'tum', name: 'Technical University of Munich', country: 'DE' };
const meta: Meta<typeof AgreementDrawer> = {
  title: 'Study Abroad/AgreementDrawer',
  component: AgreementDrawer,
  args: { school, aggregators: ['Levntura', 'EduLink Partners', 'Global Campus Network'], inline: true, onClose: () => {}, onSave: () => {} },
};
export default meta;
type S = StoryObj<typeof AgreementDrawer>;

export const Empty: S = {};
export const CommissionPerYear: S = { args: { agreement: { ...emptyAgreement(), type: 'Direct Agreement', status: 'Active', yrs: ['15', '10'], rate: '15' } } };
export const NoCommission: S = { args: { agreement: { ...emptyAgreement(), comm: 'None' } } };
