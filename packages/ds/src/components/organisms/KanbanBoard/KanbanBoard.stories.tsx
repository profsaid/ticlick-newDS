import type { Meta, StoryObj } from '@storybook/react';
import { KanbanBoard } from './KanbanBoard';
import { KANBAN_SAMPLE } from './fixtures';

const STAGES = ['Profile', 'Ticket', 'Interview', 'Visa', 'Travel'];
const cols = (over: Record<string, object> = {}) => STAGES.map((stage) => ({ stage, cards: KANBAN_SAMPLE[stage], ...(over[stage] ?? {}) }));

const meta = {
  title: 'Organisms/KanbanBoard',
  component: KanbanBoard,
  parameters: { layout: 'padded' },
  decorators: [(S) => <div style={{ width: 1248, height: 839, display: 'flex', flexDirection: 'column' }}><S /></div>],
  args: { columns: cols() },
  argTypes: { onColumnMenu: { action: 'column menu' }, onExpand: { action: 'expand' }, onShowMore: { action: 'show more' }, onOpenCard: { action: 'open card' } },
} satisfies Meta<typeof KanbanBoard>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Five stages with counts, "ready to move" line and the first 25 cards of each. v1.1.0: the board lists Active participants only (Completed / Exited / Archived live on the Tracker's status tabs); an Active participant with a withdrawal request shows the orange pill on the card. */
export const Default: Story = {};
/** Visa minimised to the 48 px vertical tab. */
export const MinimisedColumn: Story = { args: { columns: cols({ Visa: { minimised: true } }) } };
/** A column with no participants. */
export const EmptyColumn: Story = { args: { columns: cols({ Interview: { cards: [] } }) } };
/** Wider column (resized). */
export const ResizedColumn: Story = { args: { columns: cols({ Profile: { width: 380 } }) } };
