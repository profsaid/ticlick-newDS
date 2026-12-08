import type { Meta, StoryObj } from '@storybook/react';
import { ActiveFilters } from './ActiveFilters';

const noop = () => undefined;
const meta = {
  title: 'Study Abroad/ActiveFilters',
  component: ActiveFilters,
  args: { filters: [{ label: 'Tuition ≤ EGP 600k', clear: noop }, { label: 'Intake: Sep 2027', clear: noop }, { label: 'Scholarship available', clear: noop }] },
  decorators: [(S) => <div style={{ width: 904 }}><S /></div>],
} satisfies Meta<typeof ActiveFilters>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Three active filters with "Clear Selection". */
export const Default: Story = {};
/** No filters: nothing is drawn. */
export const None: Story = { args: { filters: [] } };
