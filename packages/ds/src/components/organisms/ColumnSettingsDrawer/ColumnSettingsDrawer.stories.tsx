import type { Meta, StoryObj } from '@storybook/react';
import { ColumnSettingsDrawer } from './ColumnSettingsDrawer';
import type { ColumnSetting } from './ColumnSettingsDrawer';
import { LEAD_COLUMNS } from '@/components/organisms/DataTable/samples';

const meta = { title: 'Organisms/ColumnSettingsDrawer', component: ColumnSettingsDrawer, parameters: { layout: 'padded' }, args: { firstLabel: 'Lead', inline: true } } satisfies Meta<typeof ColumnSettingsDrawer>;
export default meta;
type Story = StoryObj<typeof meta>;
const cols: ColumnSetting[] = [
  { key: 'email', label: 'Email', visible: true }, { key: 'phone', label: 'Phone Number', visible: true }, { key: 'wa', label: 'Whatsapp Number', visible: false },
  { key: 'assigned', label: 'Assigned to', visible: true, pinned: true }, { key: 'status', label: 'Status', visible: true, renamed: 'Lead stage' },
  { key: 'cx1', label: 'Visa notes', visible: true, custom: true },
];
export const Default: Story = { args: { columns: cols } };
export const Searching: Story = { args: { columns: cols, defaultQuery: 'pho' } };
export const NoMatch: Story = { args: { columns: cols, defaultQuery: 'zzz' } };
export const FooterAfterChange: Story = { args: { columns: cols, changed: true } };
export const FooterInView: Story = { args: { columns: cols, changed: true, viewName: 'Hot leads' } };
export const FooterSavingNewView: Story = { args: { columns: cols, saving: true } };
/** The Leads page's own column list at the prototype's page height (982 px). */
export const LeadsAtPageHeight: Story = { args: { columns: LEAD_COLUMNS.slice(1, -1).map((c) => ({ key: c.key, label: String(c.title ?? c.label), visible: !c.hidden })), inlineHeight: 982 } };
