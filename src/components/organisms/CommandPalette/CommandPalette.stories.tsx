import type { Meta, StoryObj } from '@storybook/react';
import { CommandPalette } from './CommandPalette';

const PAGES = [
  { label: 'Leads', href: 'leads', icon: 'v:tagUser' }, { label: 'Follow-ups', href: 'leads/follow-ups', icon: 'v:tagUser' },
  { label: 'Programs Management › Exchange Programs', href: 'programs', icon: 'tc:course' }, { label: 'Programs Management › Study Abroad Programs', href: 'sa/programs', icon: 'tc:course' },
  { label: 'Cultural Exchange › Tracker', href: 'tracker', icon: 'tc:exchange-program' }, { label: 'Cultural Exchange › Documents', href: 'documents', icon: 'tc:exchange-program' },
  { label: 'Cultural Exchange › Placements', href: 'placements', icon: 'tc:exchange-program' }, { label: 'Cultural Exchange › Applications', href: 'applications', icon: 'tc:exchange-program' },
  { label: 'Study Abroad › Tracker', href: 'sa/tracker', icon: 'tc:study-abroad-program' },
];
const PEOPLE = [{ id: 'p1', name: 'Mohamed Ali', sub: 'Work and Travel' }, { id: 'p2', name: 'Sara Hassan', sub: 'Internship' }, { id: 'p3', name: 'Mona Samir', sub: 'Work and Travel' }];
const LEADS = [{ id: 'l1', name: 'Omar Khaled', sub: 'L-1001' }, { id: 'l2', name: 'Mona Adel', sub: 'L-1002' }];

const meta = {
  title: 'Organisms/CommandPalette',
  component: CommandPalette,
  parameters: { layout: 'fullscreen' },
  args: { pages: PAGES, participants: PEOPLE, leads: LEADS, inline: true, inlineHeight: 560 },
  argTypes: { onPick: { action: 'pick' }, onClose: { action: 'close' }, onQueryChange: { action: 'query' } },
} satisfies Meta<typeof CommandPalette>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Empty query: the first 8 pages. */
export const Default: Story = {};
/** Query matches pages, participants and leads. */
export const Query: Story = { args: { defaultQuery: 'mo' } };
/** Query matches a page. */
export const PagesOnly: Story = { args: { defaultQuery: 'tracker' } };
/** Nothing matches. */
export const NoResults: Story = { args: { defaultQuery: 'zzz' } };
