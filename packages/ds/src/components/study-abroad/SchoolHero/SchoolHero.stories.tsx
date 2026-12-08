import type { Meta, StoryObj } from '@storybook/react';
import { SchoolHero } from './SchoolHero';
import { SCHOOL } from '../_shared/saData';

const meta = {
  title: 'Study Abroad/SchoolHero',
  component: SchoolHero,
  args: { school: SCHOOL.tum },
  decorators: [(S) => <div style={{ width: 1200 }}><S /></div>],
} satisfies Meta<typeof SchoolHero>;
export default meta;
type Story = StoryObj<typeof meta>;

export const WithCoverPhoto: Story = { name: 'With cover photo' };
export const WithoutCover: Story = { name: 'Without cover photo', args: { school: SCHOOL.man } };
export const NotRecognised: Story = { name: 'Not recognised, no ranking', args: { school: SCHOOL.uab } };
