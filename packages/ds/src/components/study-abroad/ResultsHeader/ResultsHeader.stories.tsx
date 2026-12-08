import type { Meta, StoryObj } from '@storybook/react';
import { ResultsHeader } from './ResultsHeader';
import { SaSelect } from '../SaSelect';

const meta = {
  title: 'Study Abroad/ResultsHeader',
  component: ResultsHeader,
  args: { title: '380 programs at 100 institutions', subtitle: 'Your agency catalog only' },
  decorators: [(S) => <div style={{ width: 904 }}><S /></div>],
} satisfies Meta<typeof ResultsHeader>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Count line and Sort select. */
export const Default: Story = {
  render: (a) => <ResultsHeader {...a}><SaSelect variant="sort" label="Sort" value="Best fit" options={['Best fit', 'Eligibility first', 'Lowest tuition', 'Next deadline', 'Recently updated']} align="right" menuWidth={220} onChange={() => undefined} /></ResultsHeader>,
};
/** With a student picked the second line also counts how many meet the requirements. */
export const WithStudent: Story = { args: { subtitle: 'Your agency catalog only · 41 meet requirements · 63 close' } };
