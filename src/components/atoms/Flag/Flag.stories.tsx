import type { Meta, StoryObj } from '@storybook/react';
import { Flag, FC_FLAG, svgFlagCodes } from './Flag';

const meta = {
  title: 'Atoms/Flag',
  component: Flag,
  args: { kind: 'emoji', country: 'Egypt' },
  argTypes: {
    kind: { control: 'inline-radio', options: ['emoji', 'svg', 'globe'] },
    country: { control: 'select', options: Object.keys(FC_FLAG) },
    code: { control: 'select', options: svgFlagCodes },
    size: { control: { type: 'number', min: 16, max: 64, step: 4 } },
  },
} satisfies Meta<typeof Flag>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Emoji: Story = {};
export const EmojiUnknown: Story = { args: { country: 'Atlantis' }, name: 'Emoji · unknown country' };
export const Svg: Story = { args: { kind: 'svg', code: 'DE' }, name: 'SVG (round)' };
export const SvgSmall: Story = { args: { kind: 'svg', code: 'UK', size: 24 }, name: 'SVG · 24 px' };
export const SvgUnknown: Story = { args: { kind: 'svg', code: 'XX' }, name: 'SVG · unknown code' };
export const Globe: Story = { args: { kind: 'globe' }, name: 'Globe (no country code)' };
export const AllSvg: Story = {
  render: () => <div className="flex gap-3">{svgFlagCodes.map((c) => <Flag key={c} kind="svg" code={c} size={32} />)}</div>,
  name: 'All SVG flags',
};
