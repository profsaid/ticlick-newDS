import type { Meta, StoryObj } from '@storybook/react';
import { FlightDrawer } from './FlightDrawer';

const meta = {
  title: 'Organisms/FlightDrawer',
  component: FlightDrawer,
  parameters: { layout: 'fullscreen' },
  args: { kind: 'arr', name: 'Lina Mostafa', motion: 'none', inline: true, inlineHeight: 982 },
  argTypes: {
    kind: { control: 'inline-radio', options: ['arr', 'ret'] },
    name: { control: 'text' },
    values: { control: 'object' },
    error: { control: 'text' },
    motion: { control: 'select', options: ['auto', 'none'] },
    inline: { control: 'boolean' },
    onSave: { control: false },
    onClose: { control: false },
  },
} satisfies Meta<typeof FlightDrawer>;
export default meta;
type Story = StoryObj<typeof meta>;

/** "Destination flight" with a flight already added. */
export const ArrivalFilled: Story = { args: { values: { no: 'TK 1002', air: 'Istanbul Airport (IST)', date: '2026-11-28', time: '15:30' } } };
/** "Return flight" not added yet: every field empty. */
export const ReturnEmpty: Story = { args: { kind: 'ret' } };
/** Flight number filled, the date left empty and Confirm pressed: "Enter the arrival date". */
export const WithError: Story = { args: { values: { no: 'TK 1002' }, error: 'Enter the arrival date' } };
