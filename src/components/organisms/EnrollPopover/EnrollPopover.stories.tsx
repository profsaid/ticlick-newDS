import type { Meta, StoryObj } from '@storybook/react';
import { EnrollPopover } from './EnrollPopover';

const meta = {
  title: 'Organisms/EnrollPopover',
  component: EnrollPopover,
  parameters: { layout: 'fullscreen' },
  args: { name: 'Youssef Tarek', email: 'youssef.tarek@mail.com', program: 'Au Pair USA', programCode: '#PRG-2600', inline: true, inlineHeight: 560 },
  argTypes: {
    name: { control: 'text' }, email: { control: 'text' }, program: { control: 'text' }, programCode: { control: 'text' },
    step: { control: 'select', options: ['ask', 'enrolling', 'done'] }, inline: { control: 'boolean' }, inlineHeight: { control: 'number' },
    onEnroll: { control: false }, onClose: { control: false }, onOpenProfile: { control: false },
  },
} satisfies Meta<typeof EnrollPopover>;
export default meta;
type Story = StoryObj<typeof meta>;

/** "Are you sure you want to enroll?" with the person and program cards. Press Enroll to see the next two steps. */
export const Programs: Story = { args: { step: 'ask' } };
/** Enroll pressed: the button shows its spinner and "Enrolling…". */
export const Enrolling: Story = { args: { step: 'enrolling' } };
/** "Enrolled Successfully": animated check, the program card turned green, Close / Open participant profile. */
export const Enrolled: Story = { args: { step: 'done' } };
