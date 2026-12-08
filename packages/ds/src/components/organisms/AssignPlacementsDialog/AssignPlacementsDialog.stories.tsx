import type { Meta, StoryObj } from '@storybook/react';
import { AssignPlacementsDialog } from './AssignPlacementsDialog';

const PLACEMENTS = [
  { id: 'PLC1', pos: 'Food & Beverage Associate', host: 'Cedar Point', city: 'Sandusky' },
  { id: 'PLC2', pos: 'Lifeguard', host: 'Six Flags', city: 'Jackson' },
  { id: 'PLC3', pos: 'Housekeeping', host: 'Hyatt Resort', city: 'Orlando' },
  { id: 'PLC4', pos: 'Camp Counselor', host: 'Camp Pinewood', city: 'Lake Placid' },
];

const meta = {
  title: 'Organisms/AssignPlacementsDialog',
  component: AssignPlacementsDialog,
  args: { placements: PLACEMENTS, participant: 'Omar Khaled', inline: true, inlineHeight: 700 },
  argTypes: {
    participant: { control: 'text' },
    count: { control: 'number' },
    skipped: { control: 'number' },
    selected: { control: 'object' },
    query: { control: 'text' },
    placements: { control: 'object' },
    inline: { control: 'boolean' },
    onAssign: { control: false },
    onClose: { control: false },
  },
} satisfies Meta<typeof AssignPlacementsDialog>;
export default meta;
type Story = StoryObj<typeof meta>;

/** One participant, nothing ticked: the primary button is disabled and says "Assign placements". */
export const OneParticipant: Story = {};
/** Several participants. */
export const SeveralParticipants: Story = { args: { participant: undefined, count: 4, skipped: 2 } };
/** Two ticked: ticked rows turn purple and the button counts them. */
export const Chosen: Story = { args: { selected: ['PLC1', 'PLC3'] } };
/** Some selected rows were skipped (waiting approval or approved): the notice under the intro line. */
export const SkippedRows: Story = { args: { participant: undefined, count: 3, skipped: 2, selected: ['PLC2'] } };
/** One skipped row: singular wording. */
export const OneSkipped: Story = { args: { participant: undefined, count: 3, skipped: 1 } };
/** Search with no match. */
export const NoMatch: Story = { args: { query: 'zzz' } };
/** Search narrows the list. */
export const Search: Story = { args: { query: 'orlando' } };
