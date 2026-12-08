import type { Meta, StoryObj } from '@storybook/react';
import { ProgramHeaderCard } from './ProgramHeaderCard';
import { PROGRAM, SCHOOL } from '../_shared/saData';

const meta = {
  title: 'Study Abroad/ProgramHeaderCard',
  component: ProgramHeaderCard,
  args: { program: PROGRAM['tum-msc-mechanical-engineering'], school: SCHOOL.tum },
  decorators: [(S) => <div style={{ width: 1200 }}><S /></div>],
} satisfies Meta<typeof ProgramHeaderCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const SavedComparedAdded: Story = { name: 'Saved, compared and added', args: { saved: true, compared: true, added: true, compareCount: 2 } };
export const NoTuitionNotRecognised: Story = { name: 'No tuition, not recognised', args: { program: PROGRAM['uab-bsc-business-administration'], school: SCHOOL.uab } };
