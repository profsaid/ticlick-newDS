import type { Meta, StoryObj } from '@storybook/react';
import { CellFrame } from '@/components/organisms/DataTable/cells';
import { FlightCell } from './FlightCell';

const ARRIVAL = { no: 'TK 1002', air: 'Istanbul Airport (IST)', date: '2026-11-28', time: '15:30' };
const RETURN = { no: 'MS 2003', air: 'Cairo International (CAI)', date: '2027-09-30', time: '08:30' };

const meta = {
  title: 'Molecules/FlightCell',
  component: FlightCell,
  args: { kind: 'arr', flight: ARRIVAL, rowId: 'P1' },
  argTypes: {
    kind: { control: 'inline-radio', options: ['arr', 'ret'] },
    flight: { control: 'object' },
    showCard: { control: 'boolean' },
    onEdit: { control: false },
  },
  decorators: [(S) => <CellFrame width={230}><S /></CellFrame>],
} satisfies Meta<typeof FlightCell>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Destination flight with a flight: date in the cell colour, " · time" in grey; the pen shows on hover. */
export const FilledArrival: Story = {};
/** Return flight with a flight. */
export const FilledReturn: Story = { args: { kind: 'ret', flight: RETURN } };
/** No flight yet: "—", and "+ Add" on hover. */
export const Empty: Story = { args: { flight: undefined } };
/** Hover (or focus) on a filled cell shows the flight card: Flight Number, Airport, Date, Time. */
export const HoverCardOpen: Story = { args: { showCard: true }, decorators: [(S) => <div style={{ minHeight: 190 }}><S /></div>] };
