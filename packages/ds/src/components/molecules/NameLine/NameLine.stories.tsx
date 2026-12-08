import type { Meta, StoryObj } from '@storybook/react';
import { CellFrame } from '@/components/organisms/DataTable/cells/CellFrame';
import { NameLine } from './NameLine';

const meta = {
  title: 'Molecules/NameLine',
  component: NameLine,
  args: { name: 'Hana Adel', code: '#LD-26979' },
  argTypes: { archived: { control: 'boolean' }, duplicate: { control: 'boolean' } },
  decorators: [(S) => <CellFrame width={240}><S /></CellFrame>],
} satisfies Meta<typeof NameLine>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Name and code. */
export const Default: Story = {};
/** Archived: grey box icon before the name. */
export const Archived: Story = { args: { archived: true } };
/** Duplicate: orange copy icon; the tooltip says why. */
export const Duplicate: Story = { args: { duplicate: true } };
/** Archived and duplicate: two markers, the code line indents 40 px. */
export const ArchivedAndDuplicate: Story = { args: { archived: true, duplicate: true } };
/** A long name is cut with an ellipsis. */
export const LongName: Story = { args: { name: 'Abdelrahman Mohamed Abdelkader Al-Mashaikh', duplicate: true } };
