import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { ProgramInfoForm, type ProgramInfoValue } from './ProgramInfoForm';

const EMPTY: ProgramInfoValue = { name: '', desc: '', ptype: '', country: '', city: '', countries: [], citySel: [], allYear: false, start: '', end: '', noPay: false, amount: '', images: [], plan: { unit: 'amt', items: [] } };

const meta = {
  title: 'Organisms/ProgramInfoForm',
  component: ProgramInfoForm,
  parameters: { layout: 'padded' },
  decorators: [(S) => <div className="bg-app-bg" style={{ width: 1248 }}><S /></div>],
  args: { module: 'exchange', value: EMPTY },
  argTypes: { module: { control: 'inline-radio', options: ['exchange', 'studyAbroad'] }, onChange: { action: 'change' }, onSelect: { action: 'select' } },
} satisfies Meta<typeof ProgramInfoForm>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Exchange program, nothing filled in. */
export const Exchange: Story = {};
/** Required fields empty after a failed Next. */
export const ExchangeErrors: Story = { args: { errors: { name: 'Program name is required', ptype: 'Select a program type', country: 'Select a country', start: 'Start date is required', end: 'End date is required', amount: 'Enter the amount' } } };
/** Filled in, All year round on (dates disabled). */
export const ExchangeFilled: Story = { args: { value: { ...EMPTY, name: 'Work and Travel USA', ptype: 'Work and Travel', country: 'Germany', city: 'Berlin', countries: ['Germany'], citySel: [['Germany', 'Berlin']], allYear: true, amount: '2000$' } } };
/** Installments: three rows adding up to the total. */
export const Installments: Story = {
  args: {
    value: {
      ...EMPTY, name: 'Work and Travel USA', ptype: 'Work and Travel', country: 'Egypt', countries: ['Egypt'], start: '2027-06-01', end: '2027-09-30', amount: '3000', mode: 'inst',
      plan: { unit: 'amt', items: [{ id: 'a', name: 'Deposit', val: '1000', due: 'enroll' }, { id: 'b', name: 'Installment 2', val: '1000', due: 'days', days: '30' }, { id: 'c', name: 'Final payment', val: '1000', due: 'days', days: '60' }] },
    },
  },
};
/** Installments that do not add up: red sum row. */
export const InstallmentsSumError: Story = {
  args: {
    value: { ...EMPTY, amount: '3000', mode: 'inst', plan: { unit: 'amt', items: [{ id: 'a', name: 'Deposit', val: '1000', due: 'enroll' }, { id: 'b', name: 'Final payment', val: '1000', due: 'days', days: '30' }] } },
    errors: { planSum: true },
  },
};
/** No payment: amount disabled. */
export const NoPayment: Story = { args: { value: { ...EMPTY, name: 'Free program', noPay: true } } };
/** Study Abroad program: name, description and images only. */
export const StudyAbroad: Story = { args: { module: 'studyAbroad' } };
/** Study Abroad with the name error. */
export const StudyAbroadError: Story = { args: { module: 'studyAbroad', errors: { name: 'Program name is required' } } };
/** Wired. */
export const Interactive: Story = {
  render: (a) => {
    const [v, setV] = useState<ProgramInfoValue>(EMPTY);
    return <ProgramInfoForm {...a} value={v} onChange={(p) => setV({ ...v, ...p })} />;
  },
};
const PLC = [
  { id: 'PLC1', pos: 'Food & Beverage Associate', host: 'Cedar Point', city: 'Sandusky', state: 'Ohio', start: '01 Jun 2027', end: '30 Sep 2027' },
  { id: 'PLC2', pos: 'Lifeguard', host: 'Six Flags', city: 'Jackson', state: 'New Jersey', start: '05 Jun 2027', end: '25 Sep 2027', usedIn: ['Summer Work & Travel', 'Internship'] },
];
/** "Placements for this program" with one picked. */
export const WithPlacements: Story = { args: { value: { ...EMPTY, plc: ['PLC1'] }, placements: PLC } };
/** The "Choose placements" dialog. */
export const ChoosingPlacements: Story = { args: { value: EMPTY, placements: PLC, choosing: true } };
