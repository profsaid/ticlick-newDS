import type { Meta, StoryObj } from '@storybook/react';
import { BulkActionBar } from './BulkActionBar';

const meta = { title: 'Organisms/BulkActionBar', component: BulkActionBar, args: { count: 3, inline: true }, parameters: { layout: 'padded' } } satisfies Meta<typeof BulkActionBar>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Leads: Story = { args: { table: 'leads' } };
export const LeadsArchived: Story = { args: { table: 'leads', allArchived: true } };
export const Tracker: Story = { args: { table: 'ceTrack' } };
export const Documents: Story = { args: { table: 'ceDocs' } };
