import type { Meta, StoryObj } from '@storybook/react';
import { TooltipProvider } from '@/components/atoms/TooltipProvider';
import { ProposalsTab } from './ProposalsTab';
import type { ProposalProgram } from './ProposalsTab';

const meta: Meta<typeof ProposalsTab> = {
  title: 'Organisms/ProposalsTab',
  component: ProposalsTab,
  parameters: { layout: 'fullscreen' },
  decorators: [(S) => <TooltipProvider><div className="px-6 py-4 prof-body bg-white" style={{ width: 1248 }}><S /></div></TooltipProvider>],
};
export default meta;
type Story = StoryObj<typeof ProposalsTab>;

const NOTE = { by: 'Ahmed Mashaikh', text: "Tuition-free and starts in April, so you won't lose a semester. Your IELTS 6.0 is enough." };
const PROGRAMS: ProposalProgram[] = [
  { id: 'p1', views: 5, asks: 2, note: NOTE, answer: 'yes', applied: true },
  { id: 'p2', recommended: true, views: 2, asks: 0 },
  { id: 'p3', views: 9, asks: 0, answer: 'no', note: NOTE },
  { id: 'p4', views: 0, asks: 0, note: NOTE },
];
const BASE = {
  current: 0, title: "Engineering master's in Germany",
  counsellor: { initials: 'AM', name: 'Ahmed Mashaikh', role: 'Councillor', whatsappUnread: 2, unreadReplies: 5 },
  message: "Hi here are three engineering master's programs in Germany that fit your grades and budget. I marked TUM as my recommendation because it's tuition-free and starts in April. Tap “I'm interested” on any program, or ask me a question below.",
  programs: PROGRAMS, stats: { link: 'https://proposal.levntura.com', sent: '17 Oct 2028', expire: '17 Oct 2028', opened: 'x5 Times' },
};
/** Programs: the proposal's programs as cards. */
export const Programs: Story = { args: { ...BASE, tab: 'Programs' } };
/** Compare: the programs side by side in a table. */
export const Compare: Story = { args: { ...BASE, tab: 'Compare' } };
