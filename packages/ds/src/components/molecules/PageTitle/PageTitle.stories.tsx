import type { Meta, StoryObj } from '@storybook/react';
import { PageTitle, DashboardToggle } from './PageTitle';
import { ProgramChip } from '@/components/molecules/ProgramChip';

const meta = {
  title: 'Molecules/Page Title',
  component: PageTitle,
  decorators: [(Story) => <div style={{ width: 720 }}><Story /></div>],
  args: { title: 'Leads', icon: 'tc:leads' },
  argTypes: { icon: { control: 'text' }, title: { control: 'text' } },
} satisfies Meta<typeof PageTitle>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Plain title with the module icon tile. */
export const Default: Story = {};
/** Profile page: back arrow first. */
export const WithBack: Story = { args: { title: 'Student profile', icon: 'tc:study-abroad-program', backHref: '#sa/applications', backLabel: 'Applications' } };
/** Title is the sub-page dropdown trigger (closed). */
export const SubPageDropdownClosed: Story = { args: { title: 'Applications', icon: 'tc:application', group: 'Study Abroad' } };
/** Same trigger, menu open (tinted). */
export const SubPageDropdownOpen: Story = { args: { title: 'Applications', icon: 'tc:application', group: 'Study Abroad', menuOpen: true } };
/** `crumbHead`: program chip and dashboard toggle after the divider. */
export const WithProgramChipAndDashboardToggle: Story = {
  args: {
    title: 'Applications', icon: 'tc:application', group: 'Study Abroad',
    toolbar: (
      <>
        <ProgramChip variant="toolbar" label="All programs" count={24} />
        <DashboardToggle on />
      </>
    ),
  },
};
/** Dashboard toggle: dashboard visible. */
export const DashboardToggleOn: Story = { render: () => <DashboardToggle on /> };
/** Dashboard toggle: dashboard hidden. */
export const DashboardToggleOff: Story = { render: () => <DashboardToggle on={false} /> };
