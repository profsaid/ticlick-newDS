import type { Meta, StoryObj } from '@storybook/react';
import { PhoneEditor } from './PhoneEditor';

const meta = {
  title: 'Molecules/PhoneEditor',
  component: PhoneEditor,
  args: { value: ['+20', '1001234567'], inline: true, width: 300 },
  argTypes: {
    value: { control: 'object' },
    label: { control: 'text' },
    listOpen: { control: 'boolean' },
    error: { control: 'text' },
    inline: { control: 'boolean' },
    anchor: { control: false },
    onSave: { action: 'save' },
    onCancel: { action: 'cancel' },
    onTab: { action: 'tab' },
  },
  decorators: [(S) => <div style={{ minHeight: 400 }}><S /></div>],
} satisfies Meta<typeof PhoneEditor>;
export default meta;
type Story = StoryObj<typeof meta>;

/** One field "+20 1001234567" with the Egypt flag. Enter, Tab or a press outside saves; Esc cancels. */
export const WithCode: Story = {};
/** Empty field: the globe. Saving an empty field saves an empty phone (the host's toast offers Undo). */
export const Empty: Story = { args: { value: null } };
/** No code typed: the globe. */
export const NoCode: Story = { args: { value: [null, '1001234567'] } };
/** Unknown code (+999): the globe, the number is kept. */
export const UnknownCode: Story = { args: { value: ['+999', '1234567'] } };
/** The flag button opens the searchable country list; picking one replaces the code. */
export const CountryListOpen: Story = { args: { listOpen: true } };
/** "Enter 7–12 digits" and the other messages show under the box in red. */
export const Error: Story = { args: { value: ['+20', '123'], error: 'Enter 7–12 digits' } };
/** Whatsapp number. */
export const Whatsapp: Story = { args: { label: 'Whatsapp Number', value: ['+966', '501234567'] } };
