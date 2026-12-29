import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { ProgramTemplates, SaveTemplateForm, TemplateCard, type TemplateCardData } from './ProgramTemplates';

const mk = (id: string, name: string, o: Partial<TemplateCardData> = {}): TemplateCardData => ({ id, name, sub: 'Ready-made by Ticlick', desc: 'Seasonal jobs in the United States for university students.', stages: 4, questions: 5, documents: 4, keywords: '', ...o });
const MINE = mk('m1', 'Summer Work & Travel', { mine: true, sub: 'Saved 29 Nov 2026', desc: 'Work and Travel · United States', stages: 11, questions: 12, documents: 6, keywords: 'Work and Travel United States' });
const TICLICK = [
  mk('t1', 'Work and Travel', { sub: 'Work and Travel · United States', keywords: 'Work and Travel United States' }),
  mk('t2', 'Internship', { desc: 'Placement with a host company in the student’s field of study.', questions: 3, documents: 5, keywords: 'Internship' }),
  mk('t3', 'Camp Counselor', { sub: 'Camp Counselor · United States', desc: 'Summer camp jobs working with children.', stages: 4, questions: 4, documents: 4, keywords: 'Camp Counselor United States' }),
];

const meta = {
  title: 'Organisms/ProgramTemplates',
  component: ProgramTemplates,
  parameters: { layout: 'fullscreen' },
  decorators: [(S) => <div className="bg-app-bg" style={{ width: 1200 }}><S /></div>],
  args: { templates: [MINE, ...TICLICK] },
  argTypes: { onBlank: { action: 'blank' }, onRetry: { action: 'retry' }, onClearSearch: { action: 'clear search' }, onMore: { action: 'more' }, onUse: { action: 'use' }, onQuery: { action: 'query' } },
} satisfies Meta<typeof ProgramTemplates>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Start page of a new program: Blank program, My templates, Ticlick templates. */
export const Default: Story = {};
/** More than 5 templates: the search field shows. Type to filter; no match shows "No templates match". */
export const WithSearch: Story = {
  render: (args) => {
    const [q, setQ] = useState('');
    return <ProgramTemplates {...args} templates={[MINE, ...TICLICK, mk('t4', 'Au Pair', { keywords: 'Au Pair' }), mk('t5', 'Teach Abroad', { keywords: 'Teach Abroad' })]} query={q} onQuery={setQ} onClearSearch={() => setQ('')} />;
  },
};
/** The search finds only Ticlick templates: "My templates" is left out. */
export const SearchOnlyTiclick: Story = { args: { query: 'camp', templates: [MINE, ...TICLICK, mk('t4', 'Au Pair'), mk('t5', 'Teach Abroad')] } };
/** Nothing matches the search. */
export const NoResults: Story = { args: { query: 'zzz', templates: [MINE, ...TICLICK, mk('t4', 'Au Pair'), mk('t5', 'Teach Abroad')] } };
/** No templates of your own yet. */
export const NoOwnTemplates: Story = { args: { templates: TICLICK } };
/** No templates at all. */
export const NoTemplates: Story = { args: { templates: [] } };
/** Loading. */
export const Loading: Story = { args: { status: 'loading' } };
/** The templates did not load. */
export const LoadError: Story = { args: { status: 'error' } };
/** One card. */
export const Card: StoryObj<typeof TemplateCard> = { render: () => <div style={{ width: 300 }}><TemplateCard {...MINE} /></div> };
/** Save as template dialog body: name and description. */
export const SaveForm: StoryObj<typeof SaveTemplateForm> = {
  render: () => <div style={{ width: 480 }} className="bg-white p-5"><SaveTemplateForm name="" about="" /></div>,
};
/** Name already used. */
export const SaveFormError: StoryObj<typeof SaveTemplateForm> = { render: () => <div style={{ width: 480 }} className="bg-white p-5"><SaveTemplateForm name="Summer Work & Travel" about="" error="You already have a template with this name" /></div> };
