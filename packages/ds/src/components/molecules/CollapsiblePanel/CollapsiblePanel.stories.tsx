import type { Meta, StoryObj } from '@storybook/react';
import { CollapsiblePanel, ListPanel } from './CollapsiblePanel';
import { Banner } from '@/components/molecules/Banner';

const meta = {
  title: 'Molecules/CollapsiblePanel',
  component: CollapsiblePanel,
  decorators: [(S) => <div style={{ width: 360 }}><S /></div>],
  args: { title: 'Fixed Questions' },
  argTypes: { open: { control: 'boolean' }, scroll: { control: 'boolean' }, searchable: { control: 'boolean' }, tip: { control: 'text' }, onOpenChange: { action: 'openChange' }, onQueryChange: { action: 'queryChange' } },
} satisfies Meta<typeof CollapsiblePanel>;
export default meta;
type Story = StoryObj<typeof meta>;

const rows = ['Full name', 'Date of birth', 'Nationality', 'Passport number'].map((t) => <div key={t} className="shrink-0 text-sm text-grey-900">{t}</div>);

/** Open: body slides down, chevron up. */
export const Open: Story = { args: { open: true, children: rows } };
/** Closed: header alone with full rounded corners. */
export const Closed: Story = { args: { open: false, children: rows } };
/** With the ⓘ help text after the title (`PANEL_TIPS`). */
export const WithInfoTip: Story = { args: { open: true, tip: 'Ready-made questions linked to the student profile. Students answer them once. You can rename them, but not change their type.', children: rows } };
/** Search button in the header; scrolling body. */
export const WithSearchButton: Story = { args: { open: true, searchable: true, scroll: true, children: rows } };
/** Search field open. */
export const SearchOpen: Story = { args: { open: true, searchable: true, scroll: true, query: '', children: rows } };
/** `lpanel`: rows filtered by the search; type something that is not there to see "No results". */
export const SearchableList: Story = {
  render: () => <ListPanel title="Custom Questions" items={['Full name', 'Date of birth', 'Nationality', 'Passport number'].map((t) => ({ label: t, node: <div className="text-sm text-grey-900">{t}</div> }))} />,
};
/** Hint banner above the rows. */
export const WithHint: Story = {
  render: () => <ListPanel title="Content" hint={<Banner tone="hint">Add a stage first. Rules and reminders belong to a stage.</Banner>} items={[{ label: 'Add Rule', node: <div className="text-sm">Add Rule</div> }]} />,
};
