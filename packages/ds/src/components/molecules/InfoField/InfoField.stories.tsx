import type { Meta, StoryObj } from '@storybook/react';
import { InfoField, InfoSection } from './InfoField';

const meta = {
  title: 'Molecules/InfoField',
  component: InfoField,
  decorators: [(S) => <div style={{ width: 320 }}><S /></div>],
  args: { label: 'Assigned to', value: 'Mohamed Ali' },
  argTypes: { variant: { control: 'inline-radio', options: ['row', 'stacked', 'detail'] } },
} satisfies Meta<typeof InfoField>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Profile header (`info`): 12 px label over the value. */
export const Stacked: Story = { args: { variant: 'stacked' } };
/** Empty value shows "—". */
export const StackedEmpty: Story = { args: { variant: 'stacked', label: 'Partner', value: '' } };
/** Side profile (`pvF`): label left, value right. */
export const Row: Story = { args: { variant: 'row', label: 'Source', value: 'Instagram Ads' } };
/** Application section field. */
export const Detail: Story = { args: { variant: 'detail', label: 'Nationality', value: 'Egyptian' } };
/** Application section field, empty. */
export const DetailEmpty: Story = { args: { variant: 'detail', label: 'Passport number', value: '' } };
/** Collapsible section (`appSection`), open. */
export const SectionOpen: Story = {
  render: () => <InfoSection title="Personal details" fields={[['Full name', 'Aya Alaa'], ['Date of birth', '12 May 2001'], ['Passport number', '']]} />,
};
/** Collapsible section, closed. */
export const SectionClosed: Story = {
  render: () => <InfoSection title="Personal details" open={false} fields={[['Full name', 'Aya Alaa']]} />,
};
