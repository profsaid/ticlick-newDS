import type { Meta, StoryObj } from '@storybook/react';
import { PLACEMENTS, PlacementCard, PlacementCell, PlacementReviewPopover } from './PlacementCell';

const meta = {
  title: 'Molecules/PlacementCell',
  component: PlacementCell,
  args: { state: 'Unassigned', open: false },
  argTypes: {
    state: { control: 'select', options: ['Unassigned', 'Selecting', 'Waiting approval', 'Approved', 'Rejected'] },
    count: { control: 'number' },
    approved: { control: 'object' },
    open: { control: 'boolean' },
    showCard: { control: 'boolean' },
  },
  decorators: [(S, c) => (c.parameters.bare ? <S /> : <div style={{ width: 200 }}><S /></div>)],
} satisfies Meta<typeof PlacementCell>;
export default meta;
type Story = StoryObj<typeof meta>;

/** No placements assigned yet. Keeps the chevron, does nothing for now. */
export const Unassigned: Story = {};
/** The participant is choosing their 3 preferred placements. */
export const Selecting: Story = { args: { state: 'Selecting' } };
/** Three placements chosen; the pill opens the review popover. */
export const WaitingApproval: Story = { args: { state: 'Waiting approval' } };
/** Review popover open. */
export const WaitingApprovalOpen: Story = { args: { state: 'Waiting approval', open: true } };
/** Approved: a green tag; hovering it shows the placement card. */
export const Approved: Story = { args: { state: 'Approved', approved: PLACEMENTS[0] } };
/** Rejected: all 3 were rejected. Keeps the chevron, does nothing for now. */
export const Rejected: Story = { args: { state: 'Rejected' } };

type Popover = StoryObj<typeof PlacementReviewPopover>;
/** Review popover: three pending placements, Approve / Reject on each. */
export const ReviewPopover: Popover = {
  parameters: { bare: true },
  render: () => <PlacementReviewPopover name="Hana Adel" items={PLACEMENTS.slice(0, 3).map((p) => ({ ...p, st: 'Pending' as const }))} />,
};
/** Review popover after one was rejected. */
export const ReviewPopoverOneRejected: Popover = {
  parameters: { bare: true },
  render: () => <PlacementReviewPopover name="Hana Adel" items={PLACEMENTS.slice(0, 3).map((p, i) => ({ ...p, st: i === 1 ? ('Rejected' as const) : ('Pending' as const) }))} />,
};
/** Review popover when everything is decided (status pills only). */
export const ReviewPopoverDecided: Popover = {
  parameters: { bare: true },
  render: () => <PlacementReviewPopover name="Hana Adel" state="Approved" items={PLACEMENTS.slice(0, 3).map((p, i) => ({ ...p, st: i === 0 ? ('Approved' as const) : ('Rejected' as const) }))} />,
};
/** The placement card shown on hover of "Approved". */
export const PlacementCardStory: StoryObj<typeof PlacementCard> = {
  name: 'Placement card',
  parameters: { bare: true },
  render: () => <div className="pop2 p-3" style={{ position: 'static', width: 280 }}><PlacementCard placement={PLACEMENTS[1]} /></div>,
};
