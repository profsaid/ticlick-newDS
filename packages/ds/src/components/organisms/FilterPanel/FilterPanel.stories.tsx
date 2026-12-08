import type { Meta, StoryObj } from '@storybook/react';
import { FilterPanel } from './FilterPanel';
import { FIELDS, LEADS_FIELDS } from './samples';

const meta = { title: 'Organisms/FilterPanel', component: FilterPanel, parameters: { layout: 'padded' }, decorators: [(S) => <div style={{ width: 400 }}><S /></div>] } satisfies Meta<typeof FilterPanel>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Popover: Story = { args: { fields: FIELDS, count: 2 } };
/** The Leads page's own Filter popover, nothing chosen (as the prototype opens it). */
export const PopoverLeads: Story = { args: { fields: LEADS_FIELDS, count: 0 } };
export const PopoverEmpty: Story = { args: { fields: FIELDS.map((f) => ({ ...f, selected: [] })), count: 0 } };
export const PopoverFieldOpen: Story = { args: { fields: FIELDS, count: 2, openField: 'x:assigned' } };
export const PopoverDisabledField: Story = { args: { fields: [...FIELDS.slice(0, 2), { id: 'c:est', label: 'Enrollment status', values: ['Enrolled'], disabled: true, hint: 'Select a program first' }], count: 1 } };
export const Drawer: Story = { args: { variant: 'drawer', fields: FIELDS, count: 2, inline: true }, decorators: [(S) => <div style={{ width: 600 }}><S /></div>] };
/** The Leads page's own Filter drawer (the popover expanded) at the prototype's page height (982 px). */
export const DrawerLeads: Story = { args: { variant: 'drawer', fields: LEADS_FIELDS, count: 0, inline: true, inlineHeight: 982 }, decorators: [(S) => <div style={{ width: 600 }}><S /></div>] };
