import type { Meta, StoryObj } from '@storybook/react';
import { RichTextEditor } from './RichTextEditor';

const PH = 'e.g Up on the north Mediterranean coastline is Alexandria, with more pleasant temperatures and low rainfall, although slightly wetter than inland Egy…';
const meta = {
  title: 'Molecules/RichTextEditor',
  component: RichTextEditor,
  args: { label: 'Program Description', max: 1000, placeholder: PH, value: '' },
  argTypes: {
    label: { control: 'text' },
    max: { control: 'number' },
    placeholder: { control: 'text' },
    value: { control: 'text' },
    onChange: { action: 'change' },
    onNotWired: { action: 'notWired' },
  },
  decorators: [(S) => <div style={{ width: 640 }}><S /></div>],
} satisfies Meta<typeof RichTextEditor>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Empty: placeholder shown, "Characters remaining : 1000". */
export const Empty: Story = {};
/** Filled: the counter follows the text (tags are not counted). */
export const Filled: Story = { args: { value: '<p>Alexandria sits on the <b>north Mediterranean coast</b> with mild temperatures.</p>' } };
/** Near the limit: typing past the limit is cut. */
export const NearLimit: Story = { args: { max: 60, value: 'Alexandria sits on the north Mediterranean coast.' } };
