import type { Meta, StoryObj } from '@storybook/react';
import { NoteEditor } from './NoteEditor';

const meta = {
  title: 'Molecules/NoteEditor',
  component: NoteEditor,
  args: {},
  argTypes: {
    placeholder: { control: 'text' },
    label: { control: 'text' },
    value: { control: 'text' },
    compact: { control: 'boolean' },
    onInput: { action: 'input' },
    askLink: { control: false },
  },
  decorators: [(S) => <div style={{ width: 360 }}><S /></div>],
} satisfies Meta<typeof NoteEditor>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Empty note box with the toolbar (bold, italic, bullets, link). Click inside: the border turns primary. */
export const Empty: Story = {};
/** With text. */
export const Filled: Story = { args: { value: 'Called the student, <b>wants a visa call</b> next week.' } };
/** Notes popover: placeholder "Write a note… (⌘↵ to save)"; the toolbar shows only while the box has focus. */
export const Compact: Story = { args: { compact: true, label: 'Write a note', placeholder: 'Write a note… (⌘↵ to save)' } };
