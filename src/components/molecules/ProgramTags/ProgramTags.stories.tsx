import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { ProgramTags } from './ProgramTags';
import type { ProgramTagItem } from './ProgramTags';

const P = (names: string[]): ProgramTagItem[] => names.map((label, i) => ({ id: `P${i + 1}`, label }));
const FEW = P(['Travel in Turkey', 'WT USA']);
const FOUR = P(['Travel in Turkey', 'WT USA', 'English in UK', 'Internship']);
const MANY = P(['Travel in Turkey', 'WT USA', 'English in UK', 'Internship', 'Camp Counselor', 'Summer Work & Travel', 'Au Pair USA']);

const meta = {
  title: 'Molecules/ProgramTags',
  component: ProgramTags,
  args: { tabs: FEW, currentId: 'P1', max: 4 },
  argTypes: { tabs: { control: 'object' }, currentId: { control: 'text' }, max: { control: 'number' }, onSelect: { control: false } },
  // the side profile is 480 px wide
  decorators: [(S) => <div style={{ width: 480 }}><S /></div>],
  render: (args) => {
    const [cur, setCur] = useState(args.currentId);
    return <ProgramTags {...args} currentId={cur} onSelect={setCur} />;
  },
} satisfies Meta<typeof ProgramTags>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Two programs, the first chosen. */
export const TwoPrograms: Story = {};
/** Exactly four: no "+n more". */
export const FourPrograms: Story = { args: { tabs: FOUR } };
/** More than four: the rest sit behind "+3 more". */
export const MoreThanFour: Story = { args: { tabs: MANY } };
/** The chosen program is in the hidden part: it moves into the last visible slot, the displaced one goes to the menu. */
export const ChosenInTheMenu: Story = { args: { tabs: MANY, currentId: 'P6' } };
/** A long program name is cut at 190 px; the full name is the tooltip. */
export const LongName: Story = { args: { tabs: P(['Computer Science in the Netherlands', 'WT USA']) } };
/** "+n more" menu open: searchable list of the other programs. */
export const MoreMenuOpen: Story = { args: { tabs: MANY, defaultMoreOpen: true } };
