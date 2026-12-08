import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { LABEL_SWATCHES } from '@/components/atoms/Tag';
import { ColorSwatch } from './ColorSwatch';

const meta = {
  title: 'Atoms/Color Swatch',
  component: ColorSwatch,
  args: { color: LABEL_SWATCHES[0].color, on: false, label: 'Colour red' },
  argTypes: { color: { control: 'text' }, on: { control: 'boolean' } },
} satisfies Meta<typeof ColorSwatch>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Off: Story = {};
export const On: Story = { args: { on: true } };
export const Picker: Story = {
  render: () => {
    const [i, setI] = useState(0);
    return (
      <div className="flex flex-wrap gap-2 w-[330px]">
        {LABEL_SWATCHES.map((s, k) => <ColorSwatch key={k} color={s.color} on={k === i} label={`Colour ${k + 1}`} onClick={() => setI(k)} />)}
      </div>
    );
  },
  name: 'Picker (14 colours)',
};
