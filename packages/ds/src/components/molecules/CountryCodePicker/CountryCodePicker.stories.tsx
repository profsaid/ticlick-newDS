import type { Meta, StoryObj } from '@storybook/react';
import { CountryCodePicker } from './CountryCodePicker';

const meta = {
  title: 'Molecules/CountryCodePicker',
  component: CountryCodePicker,
  args: { open: true, autoFocus: true },
  argTypes: {
    open: { control: 'boolean' },
    value: { control: 'text' },
    autoFocus: { control: 'boolean' },
    defaultQuery: { control: 'text' },
    onPick: { action: 'pick' },
    onClose: { action: 'close' },
  },
  // `.fc-codes` is absolutely positioned under the phone field: give it a relative parent
  decorators: [(S) => <div style={{ position: 'relative', width: 300, height: 340 }}><S /></div>],
} satisfies Meta<typeof CountryCodePicker>;
export default meta;
type Story = StoryObj<typeof meta>;

/** The list with no country selected (no code typed, or an unknown one). */
export const List: Story = { args: { value: undefined } };
/** Egypt selected: primary colour and tick. */
export const Selected: Story = { args: { value: '+20' } };
/** Search "ger" (matches the name or the code, `+` ignored): the others hide. */
export const Search: Story = { args: { value: '+49', defaultQuery: 'ger' } };
/** Nothing matches: "No matches". */
export const NoMatches: Story = { args: { defaultQuery: 'zzz' } };
