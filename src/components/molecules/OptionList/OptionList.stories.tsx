import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Avatar } from '@/components/atoms/Avatar';
import { ENG, LABELS, LEAD_ST, PEOPLE, PROGS } from '@/components/molecules/EditableField/fieldSamples';
import { OptionList } from './OptionList';

const items = (a: string[]) => a.map((value) => ({ value }));
const pill = (a: string[]) => a.map((value) => ({ value, content: <span className="fc-pill fc-shrink bg-grey-100 text-grey-800"><span className="truncate">{value}</span></span> }));
const people = PEOPLE.slice(0, 5).map((value) => ({ value, content: <><Avatar name={value} size={22} /><span className="flex-1 text-left truncate">{value}</span></> }));
const labelRows = LABELS.map(([value, cls]) => ({ value, content: <span className={`pill !h-6 !px-2 !text-[11px] ${cls}`}>{value}</span> }));

const FUS = ['Overdue', 'Due today', 'Upcoming', 'Resolved', 'None'];

const meta = {
  title: 'Molecules/OptionList',
  component: OptionList,
  args: { options: items(ENG), selected: ['Intermediate'] },
  argTypes: {
    variant: { control: 'select', options: ['editor', 'filter'] },
    options: { control: 'object' },
    selected: { control: 'object' },
    multi: { control: 'boolean' },
    search: { control: 'select', options: ['auto', true, false] },
    defaultQuery: { control: 'text' },
    autoFocus: { control: 'boolean' },
    noneLabel: { control: 'text' },
    footer: { control: 'boolean' },
    onPick: { action: 'pick' },
    onNone: { action: 'none' },
    onSelectAll: { action: 'selectAll' },
    onClear: { action: 'clear' },
    onCreate: { control: false },
  },
  // the editor list sits in the floating `.fc-ed` box
  decorators: [(S, c) => <div className="fc-ed" style={{ position: 'relative', width: c.parameters.editorWidth ?? 250 }}><S /></div>],
} satisfies Meta<typeof OptionList>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Editor list, single: five options so no search; tick on the picked row; the first row is highlighted for the arrow keys. */
export const SingleNoSearch: Story = {};
/** Editor list, single, more than five options: the search box appears. */
export const SingleWithSearch: Story = { args: { options: pill(LEAD_ST), autoFocus: true, selected: ['Contacted'], searchPlaceholder: 'Search status…' } };
/** Editor list, multi: check squares. */
export const Multi: Story = { parameters: { editorWidth: 300 }, args: { options: items(PROGS), selected: [PROGS[0], PROGS[2]], multi: true, autoFocus: true, searchPlaceholder: 'Search programs…' } };
/** Editor list with an "Unassigned" row first. */
export const WithNoneRow: Story = { args: { options: people, selected: [], noneLabel: 'Unassigned', autoFocus: true, search: true, searchPlaceholder: 'Search employees…' } };
/** Labels with "Create label “x”" for a name that is not in the list (type in the search). */
export const CreateRow: Story = {
  parameters: { editorWidth: 300 },
  args: { options: labelRows, selected: [], multi: true, searchPlaceholder: 'Search labels…', defaultQuery: 'Priority', autoFocus: true },
  render: (a) => <OptionList {...a} onCreate={() => undefined} />,
};
/** Filter menu, multi: checkbox rows, footer "Select all" when nothing is picked. The menu is absolutely positioned under its field. */
export const FilterMulti: Story = {
  args: { variant: 'filter', options: items(FUS), selected: [], multi: true },
  decorators: [(S) => <div className="ff open" style={{ width: 260, height: 250, position: 'relative' }}><S /></div>],
};
/** Filter menu, multi, with a pick: the footer turns into the red "Clear Selection". */
export const FilterMultiPicked: Story = {
  args: { variant: 'filter', options: items(FUS), selected: ['Overdue', 'Upcoming'], multi: true },
  decorators: [(S) => <div className="ff open" style={{ width: 260, height: 250, position: 'relative' }}><S /></div>],
};
/** Filter menu with more than five values: search shown. */
export const FilterWithSearch: Story = {
  args: { variant: 'filter', options: items(LEAD_ST), selected: ['Price'], multi: true, searchPlaceholder: 'Search status…', searchLabel: 'Search Status' },
  decorators: [(S) => <div className="ff open" style={{ width: 260, height: 460, position: 'relative' }}><S /></div>],
};
/** Filter menu, single (radio-like): tick on the picked row, no footer. */
export const FilterSingle: Story = {
  args: { variant: 'filter', options: items(['Show all', 'Active only', 'Archived only']), selected: ['Archived only'] },
  decorators: [(S) => <div className="ff open" style={{ width: 260, height: 180, position: 'relative' }}><S /></div>],
};
/** Interactive: Select all ↔ Clear Selection and the search. */
export const InteractiveFilter: Story = {
  args: { variant: 'filter', options: items(LEAD_ST), multi: true, searchPlaceholder: 'Search status…' },
  decorators: [(S) => <div className="ff open" style={{ width: 260, height: 460, position: 'relative' }}><S /></div>],
  render: (a) => {
    const [sel, setSel] = useState<string[]>([]);
    return <OptionList {...a} selected={sel} onPick={(v) => setSel((s) => (s.includes(v) ? s.filter((x) => x !== v) : [...s, v]))} onSelectAll={() => setSel(LEAD_ST)} onClear={() => setSel([])} />;
  },
};
/** No results: the typed text matches nothing. */
export const NoResults: Story = {
  args: { options: pill(LEAD_ST), selected: [], search: true, autoFocus: true, defaultQuery: 'zzz' },
};
