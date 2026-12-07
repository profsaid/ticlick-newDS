import type { Meta, StoryObj } from '@storybook/react';
import { CustomColumnDrawer } from './CustomColumnDrawer';
import type { CustomColumnType } from './CustomColumnDrawer';

const meta = { title: 'Organisms/CustomColumnDrawer', component: CustomColumnDrawer, parameters: { layout: 'padded' }, args: { inline: true } } satisfies Meta<typeof CustomColumnDrawer>;
export default meta;
type Story = StoryObj<typeof meta>;
export const ShortText: Story = {};
export const NameError: Story = { args: { errors: { name: 'Name is required' } } };
export const SingleSelectionWithOptions: Story = { args: { value: { name: 'Visa type', type: 'single', options: ['Tourist', 'Student'] } } };
export const OptionsError: Story = { args: { value: { name: 'Visa type', type: 'dd' }, errors: { options: 'Add at least one option' } } };
export const Edit: Story = { args: { mode: 'edit', value: { name: 'Visa notes', type: 'multi', options: ['A', 'B'] } } };
const T = ['long', 'num', 'phone', 'date', 'country'] as CustomColumnType[];
export const OtherTypes: Story = { render: () => <div className="flex flex-col gap-4">{T.map((t) => <CustomColumnDrawer key={t} inline value={{ name: t, type: t }} />)}</div> };
/** At the prototype's page height (982 px), as "Add column" opens it from the Columns drawer. */
export const AtPageHeight: Story = { args: { inlineHeight: 982 } };
