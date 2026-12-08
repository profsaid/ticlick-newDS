import type { Meta, StoryObj } from '@storybook/react';
import { MapCard } from './MapCard';
import { SCHOOL } from '../_shared/saData';

const meta = {
  title: 'Study Abroad/MapCard',
  component: MapCard,
  args: { school: SCHOOL.tum, campus: 'All' },
  decorators: [(S) => <div style={{ width: 750 }}><S /></div>],
} satisfies Meta<typeof MapCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const AllCampuses: Story = { name: 'All campuses' };
export const OneCampus: Story = { name: 'One campus', args: { campus: 'Garching' } };
