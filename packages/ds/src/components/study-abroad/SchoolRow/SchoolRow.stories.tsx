import type { Meta, StoryObj } from '@storybook/react';
import { SchoolRow } from './SchoolRow';
import { programsOf, SCHOOL } from '../_shared/saData';

const tum = SCHOOL.tum;
const meta = {
  title: 'Study Abroad/SchoolRow',
  component: SchoolRow,
  args: { school: tum, programCount: programsOf('tum').length },
  decorators: [(S) => <div style={{ width: 560 }}><S /></div>],
} satisfies Meta<typeof SchoolRow>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithCheckbox: Story = { name: 'With checkbox', args: { onToggle: () => undefined, checked: false } };
export const Checked: Story = { args: { onToggle: () => undefined, checked: true } };
export const Active: Story = { args: { active: true, onClick: () => undefined } };
export const NotRecognised: Story = { name: 'Not recognised in Egypt', args: { school: SCHOOL.uab, programCount: programsOf('uab').length } };
export const MonogramLogo: Story = { name: 'School without a logo image', args: { school: SCHOOL.man, programCount: programsOf('man').length } };
